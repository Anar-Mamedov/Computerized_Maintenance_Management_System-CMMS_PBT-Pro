import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Select } from "antd";
import AxiosInstance from "../../api/http";

/**
 * Sözleşme tipi filtre seçici, çoklu seçim. Tipler Kod Yönetimi'nden değil kendi tablosundan
 * (SozlesmeYonetim/GetSozlesmeTipiList) gelir; pasif tipler de geçmiş kayıtlar için listelenir.
 */
export default function SozlesmeTipiFilterSelectbox({ placeholder, value, onChange }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    AxiosInstance.get("SozlesmeYonetim/GetSozlesmeTipiList?sadeceAktif=false")
      .then((response) => {
        if (!cancelled) setOptions((response?.data || []).map((tip) => ({ value: tip.TB_CARI_SOZLESME_TIPI_ID, label: tip.CST_TANIM })));
      })
      .catch((error) => console.error("Sözleşme tipleri alınamadı:", error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Select
      mode="multiple"
      style={{ width: "100%" }}
      placeholder={placeholder}
      value={value || []}
      onChange={onChange}
      options={options}
      loading={loading}
      optionFilterProp="label"
      allowClear
      showSearch
      maxTagCount="responsive"
    />
  );
}

SozlesmeTipiFilterSelectbox.propTypes = {
  placeholder: PropTypes.string,
  value: PropTypes.array,
  onChange: PropTypes.func.isRequired,
};

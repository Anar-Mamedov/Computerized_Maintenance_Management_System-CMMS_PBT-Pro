import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { DURUMLAR, durumEtiketi } from "../durumlar";

/** Tasarımdaki durum rozeti (noktalı, yumuşak zeminli). Bilinmeyen durum metni olduğu gibi, nötr renkte gösterilir. */
export default function DurumRozeti({ deger }) {
  const { t } = useTranslation();
  const durum = DURUMLAR[deger];
  return (
    <span className={`fs-status fs-ton-${durum?.ton ?? "neutral"}`}>
      <span />
      {durumEtiketi(deger, t)}
    </span>
  );
}

DurumRozeti.propTypes = { deger: PropTypes.string };

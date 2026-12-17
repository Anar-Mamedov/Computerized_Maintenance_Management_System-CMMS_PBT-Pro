import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import DosyaUpload from "../../../../utils/components/Dosya/DosyaUpload";
import ResimUpload from "../../../../utils/components/Resim/ResimUpload";
import BosDurum from "./BosDurum";

/**
 * Ekli Belgeler / Resimler sekmesi: genel DosyaController / ResimController bileşenleri, dokümandaki REF_GRUP
 * değeriyle (FIRMA, SOZLESME). Kayıt henüz kaydedilmediyse dosya bağlanacak ID olmadığı için bilgi gösterilir.
 */
export default function EkDosyalar({ kayitId, refGrup, resim = false }) {
  const { t } = useTranslation();
  if (!kayitId) return <BosDurum baslik={t("firmaSozlesme.onceKaydedin")} metin={t("firmaSozlesme.onceKaydedinMetni")} />;
  return resim ? <ResimUpload selectedRowID={kayitId} refGroup={refGrup} allowDelete /> : <DosyaUpload selectedRowID={kayitId} refGroup={refGrup} />;
}

EkDosyalar.propTypes = { kayitId: PropTypes.number, refGrup: PropTypes.string.isRequired, resim: PropTypes.bool };

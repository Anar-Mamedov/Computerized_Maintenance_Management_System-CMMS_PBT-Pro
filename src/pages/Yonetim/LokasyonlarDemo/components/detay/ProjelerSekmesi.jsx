import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Rozet from "../Rozet";
import DetayTablosu from "./DetayTablosu";
import KayitBaglantisi from "./KayitBaglantisi";

export default function ProjelerSekmesi({ projeler }) {
  const { t } = useTranslation();
  const kolonlar = [
    { baslik: t("lokasyonlarDemo.proje.kod"), render: ({ kod }) => <KayitBaglantisi tur={t("lokasyonlarDemo.proje.kart")} kod={kod} /> },
    { baslik: t("lokasyonlarDemo.proje.tanim"), render: ({ ad }) => ad },
    { baslik: t("lokasyonlarDemo.durum"), render: ({ durum }) => <Rozet ton={durum === "Devam Ediyor" ? "basari" : "bilgi"}>{durum}</Rozet> },
  ];
  return <DetayTablosu kolonlar={kolonlar} satirlar={projeler} bosMesaj={t("lokasyonlarDemo.proje.yok")} />;
}

ProjelerSekmesi.propTypes = { projeler: PropTypes.arrayOf(PropTypes.object).isRequired };

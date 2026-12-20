import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { dosyaBoyutu, tarih } from "../../bicim";
import { BelgeIkonu } from "../ikonlar";
import DetayTablosu from "./DetayTablosu";
import KayitBaglantisi from "./KayitBaglantisi";

export default function BelgelerSekmesi({ belgeler }) {
  const { t, i18n } = useTranslation();
  const kolonlar = [
    {
      baslik: t("lokasyonlarDemo.belge.ad"),
      render: ({ ad }) => (
        <span className="flex items-center gap-2">
          <BelgeIkonu className="h-3.5 w-3.5 shrink-0 text-(--ld-soluk)" kalinlik={1.6} />
          <KayitBaglantisi tur={t("lokasyonlarDemo.belge.kart")} kod={ad} />
        </span>
      ),
    },
    { baslik: t("lokasyonlarDemo.belge.tur"), render: ({ tur }) => tur },
    { baslik: t("lokasyonlarDemo.belge.boyut"), saga: true, sinif: "tabular-nums whitespace-nowrap", render: ({ boyutKb }) => dosyaBoyutu(boyutKb, i18n.language) },
    { baslik: t("lokasyonlarDemo.belge.ekleyen"), render: ({ ekleyen }) => ekleyen },
    { baslik: t("lokasyonlarDemo.belge.tarih"), sinif: "tabular-nums whitespace-nowrap", render: (belge) => tarih(belge.tarih) },
  ];
  return <DetayTablosu kolonlar={kolonlar} satirlar={belgeler} bosMesaj={t("lokasyonlarDemo.belge.yok")} />;
}

BelgelerSekmesi.propTypes = { belgeler: PropTypes.arrayOf(PropTypes.object).isRequired };

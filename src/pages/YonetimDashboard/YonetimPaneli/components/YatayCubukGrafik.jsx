import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { sayi } from "../formatlayicilar";
import { RENKLER } from "../tema";
import GrafikAlani from "./GrafikAlani";

const YUKSEKLIK = 160;

function Ipucu({ active, payload, ipucuSatirlari }) {
  const satir = payload?.[0]?.payload;
  if (!active || !satir) return null;
  return (
    <div className="yp-tokenlar space-y-1 border border-(--yp-cizgi) bg-white p-3 text-xs shadow-md">
      <strong>{satir.etiket}</strong>
      {ipucuSatirlari(satir).map((metin) => (
        <p key={metin}>{metin}</p>
      ))}
    </div>
  );
}

Ipucu.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.array,
  ipucuSatirlari: PropTypes.func.isRequired,
  onCubukTikla: PropTypes.func,
};

/** Ariza ve durus analizlerindeki yatay cubuk grafik. `veri` elemanlari { etiket, deger, ... } bicimindedir; cubuga tiklaninca `onCubukTikla(satir)`. */
export default function YatayCubukGrafik({ veri, renk, ipucuSatirlari, onCubukTikla }) {
  const { t, i18n } = useTranslation();

  if (!veri.length) {
    return (
      <GrafikAlani yukseklik={YUKSEKLIK}>
        <div className="flex h-full items-center justify-center text-xs text-(--yp-soluk)">{t("yonetimPaneli.filtredeKayitYok")}</div>
      </GrafikAlani>
    );
  }

  return (
    <GrafikAlani yukseklik={YUKSEKLIK}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={veri} margin={{ top: 4, right: 22, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={RENKLER.cizgi} horizontal={false} />
          <XAxis type="number" allowDecimals={false} tickFormatter={(deger) => sayi(deger, i18n.language)} tick={{ fontSize: 10, fill: RENKLER.soluk }} />
          <YAxis dataKey="etiket" type="category" width={130} tick={{ fontSize: 10, fill: RENKLER.soluk }} tickLine={false} axisLine={false} />
          <Tooltip content={<Ipucu ipucuSatirlari={ipucuSatirlari} />} cursor={{ fill: RENKLER.zemin, opacity: 0.55 }} />
          <Bar
            dataKey="deger"
            fill={renk}
            radius={[0, 3, 3, 0]}
            isAnimationActive={false}
            cursor={onCubukTikla ? "pointer" : undefined}
            onClick={onCubukTikla ? (cubuk) => cubuk?.payload && onCubukTikla(cubuk.payload) : undefined}
          />
        </BarChart>
      </ResponsiveContainer>
    </GrafikAlani>
  );
}

YatayCubukGrafik.propTypes = {
  veri: PropTypes.arrayOf(
    PropTypes.shape({
      etiket: PropTypes.string.isRequired,
      deger: PropTypes.number,
    })
  ).isRequired,
  renk: PropTypes.string.isRequired,
  ipucuSatirlari: PropTypes.func.isRequired,
  onCubukTikla: PropTypes.func,
};

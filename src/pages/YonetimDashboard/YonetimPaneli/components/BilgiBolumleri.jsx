import React from "react";
import PropTypes from "prop-types";
import { Grid, Tabs } from "antd";
import { useTranslation } from "react-i18next";
import { LuAlertTriangle } from "react-icons/lu";

function BilgiTablosu({ basliklar, satirlar }) {
  return (
    <div className="overflow-x-auto rounded-md border border-(--yp-cizgi)">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="bg-(--yp-yuzey) text-(--yp-soluk)">
          <tr>
            {basliklar.map((baslik) => (
              <th key={baslik} className="px-3 py-2 font-semibold">
                {baslik}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satirlar.map(([ad, ...digerleri]) => (
            <tr key={ad} className="border-t border-(--yp-cizgi) text-(--yp-on)">
              <td className="px-3 py-2 font-medium whitespace-nowrap">{ad}</td>
              {digerleri.map((deger) => (
                <td key={deger} className="px-3 py-2">
                  {deger}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

BilgiTablosu.propTypes = {
  basliklar: PropTypes.arrayOf(PropTypes.string).isRequired,
  satirlar: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.string)).isRequired,
};

/** Bolumun bir parcasi: istege bagli baslik, paragraflar, maddeler ve tablo; `not` ise uyari kutusunda gosterilir. */
function BilgiBlogu({ blok }) {
  const { baslik, metin = [], liste = [], tablo, not: notMu } = blok;
  return (
    <section className={`space-y-2 ${notMu ? "rounded-md border border-(--yp-uyari)/30 bg-(--yp-uyari-soft) p-3" : ""}`}>
      {baslik && (
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-(--yp-on)">
          {notMu && <LuAlertTriangle size={14} className="text-(--yp-uyari)" />}
          {baslik}
        </h4>
      )}
      {metin.map((paragraf) => (
        <p key={paragraf} className="leading-relaxed text-(--yp-on)">
          {paragraf}
        </p>
      ))}
      {liste.length > 0 && (
        <ul className="m-0 list-disc space-y-1 pl-5 leading-relaxed text-(--yp-on)">
          {liste.map((madde) => (
            <li key={madde}>{madde}</li>
          ))}
        </ul>
      )}
      {tablo && <BilgiTablosu {...tablo} />}
    </section>
  );
}

BilgiBlogu.propTypes = {
  blok: PropTypes.shape({
    baslik: PropTypes.string,
    metin: PropTypes.arrayOf(PropTypes.string),
    liste: PropTypes.arrayOf(PropTypes.string),
    tablo: PropTypes.shape(BilgiTablosu.propTypes),
    not: PropTypes.bool,
  }).isRequired,
};

/**
 * Panel bilgisinin sekmeli bolumleri. Sekme adi `<baslikOneki>.<ad>`, icerigi `yonetimPaneli.bilgi.<bilgiKodu>.<ad>` cevirisidir;
 * icerik blok dizisidir: [{ baslik, metin: [], liste: [], tablo: { basliklar, satirlar }, not }]. Dar ekranda sekmeler uste gecer.
 */
export default function BilgiBolumleri({ bilgiKodu, baslikOneki, adlar }) {
  const { t } = useTranslation();
  const { md } = Grid.useBreakpoint();

  return (
    <Tabs
      tabPosition={md ? "left" : "top"}
      size="small"
      items={adlar.map((ad) => ({
        key: ad,
        label: t(`${baslikOneki}.${ad}`),
        children: (
          <div className="space-y-4 md:h-[min(56vh,540px)] md:overflow-y-auto md:pr-3">
            {t(`yonetimPaneli.bilgi.${bilgiKodu}.${ad}`, { returnObjects: true }).map((blok, sira) => (
              <BilgiBlogu key={blok.baslik ?? sira} blok={blok} />
            ))}
          </div>
        ),
      }))}
    />
  );
}

BilgiBolumleri.propTypes = {
  bilgiKodu: PropTypes.string.isRequired,
  baslikOneki: PropTypes.string.isRequired,
  adlar: PropTypes.arrayOf(PropTypes.string).isRequired,
};

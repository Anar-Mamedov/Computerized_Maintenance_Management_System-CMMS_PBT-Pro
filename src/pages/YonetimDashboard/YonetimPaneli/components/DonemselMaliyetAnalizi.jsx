import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LuCalendarRange, LuCheck, LuFocus, LuList } from "react-icons/lu";
import dayjs from "dayjs";
import "dayjs/locale/tr";
import "dayjs/locale/en";
import "dayjs/locale/ru";
import "dayjs/locale/az";
import { useProgramParaBirimi } from "../../../../hooks/useParaBirimi";
import { isaretliYuzde, kisaTutar, tutar } from "../formatlayicilar";
import { MALIYET_KATEGORILERI, RENKLER } from "../tema";
import GrafikAlani from "./GrafikAlani";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";

const TUM_ALANLAR = MALIYET_KATEGORILERI.map((kategori) => kategori.alan);
const YIL_SAYISI = 5;

/** Yil menusu: bu yildan geriye son yillar; secili yil bu araligin disindaysa o da eklenir. */
const yilSecenekleri = (seciliYil) => {
  const buYil = dayjs().year();
  const yillar = Array.from({ length: YIL_SAYISI }, (_, sira) => buYil - sira);
  return yillar.includes(seciliYil) ? yillar : [...yillar, seciliYil].sort((a, b) => b - a);
};

/** Kategori gorunurlugunu degistirir; son gorunen kategori gizlenemez. `yalniz` true ise yalnizca o kategori kalir. */
const gorunurlukDegistir = (gorunurler, alan, yalniz) => {
  if (yalniz) return [alan];
  if (gorunurler.includes(alan)) return gorunurler.length > 1 ? gorunurler.filter((item) => item !== alan) : gorunurler;
  return TUM_ALANLAR.filter((item) => item === alan || gorunurler.includes(item));
};

/** Ayin gider kirilimi; uzerine gelinen parcanin kategorisi (`vurgulanan`) kalin yazilir. */
function GrafikIpucu({ active, payload, gorunurler, vurgulanan }) {
  const { t, i18n } = useTranslation();
  const paraBirimi = useProgramParaBirimi();
  const ay = payload?.[0]?.payload;
  if (!active || !ay) return null;

  if (!ay.VeriVar) {
    return <div className="yp-tokenlar rounded-md border border-(--yp-cizgi) bg-white p-3 text-xs text-(--yp-soluk)">{t("yonetimPaneli.maliyet.veriYok", { ay: ay.etiket })}</div>;
  }

  const kategoriler = MALIYET_KATEGORILERI.filter((kategori) => gorunurler.includes(kategori.alan));
  const gorunenToplam = kategoriler.reduce((toplam, kategori) => toplam + (ay[kategori.alan] || 0), 0);
  const filtreli = kategoriler.length < MALIYET_KATEGORILERI.length;
  const para = (deger) => tutar(deger, i18n.language, paraBirimi);

  return (
    <div className="yp-tokenlar min-w-[210px] rounded-lg border border-(--yp-cizgi) bg-white px-3.5 py-2.5 text-xs shadow-md">
      <div className="mb-2 flex items-center justify-between gap-3 border-b border-(--yp-cizgi) pb-1.5">
        <span className="font-bold text-(--yp-on)">{ay.etiket}</span>
        <span className="font-bold text-(--yp-on) tabular-nums">{para(gorunenToplam)}</span>
      </div>
      <div className="space-y-1">
        {kategoriler.map((kategori) => (
          <div key={kategori.alan} className={`flex items-center justify-between gap-4 ${kategori.alan === vurgulanan ? "font-semibold" : ""}`}>
            <span className={`flex items-center gap-1.5 ${kategori.alan === vurgulanan ? "text-(--yp-on)" : "text-(--yp-soluk)"}`}>
              <span className="h-2 w-2 rounded-xs" style={{ background: kategori.renk }} />
              {t(kategori.etiket)}
            </span>
            <span className="font-medium text-(--yp-on) tabular-nums">{para(ay[kategori.alan])}</span>
          </div>
        ))}
      </div>
      {filtreli && (
        <div className="mt-2 flex items-center justify-between gap-4 border-t border-(--yp-cizgi) pt-1.5 text-[11px] text-(--yp-soluk)">
          <span>{t("yonetimPaneli.maliyet.tumKategoriler")}</span>
          <span className="tabular-nums">{para(ay.Toplam)}</span>
        </div>
      )}
      {!filtreli && ay.DegisimYuzde !== null && (
        <div className="mt-2 flex items-center justify-between border-t border-(--yp-cizgi) pt-1.5 text-[11px] text-(--yp-soluk)">
          <span>{t("yonetimPaneli.maliyet.oncekiDilimFarki")}</span>
          <span className="font-semibold text-(--yp-on) tabular-nums">{isaretliYuzde(ay.DegisimYuzde, i18n.language)}</span>
        </div>
      )}
    </div>
  );
}

GrafikIpucu.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.array,
  gorunurler: PropTypes.arrayOf(PropTypes.string).isRequired,
  vurgulanan: PropTypes.string,
};

/** Secili yilin aylik gider kirilimi (yigilmis cubuk grafik); kategoriler lejanttan gizlenip tek basina gosterilebilir. */
export default function DonemselMaliyetAnalizi({ veri, onYilDegisti }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useProgramParaBirimi();
  const [gorunurler, setGorunurler] = useState(TUM_ALANLAR);
  const [vurgulanan, setVurgulanan] = useState(null);
  const filtreli = gorunurler.length < TUM_ALANLAR.length;
  const { detayAc } = useDetay();

  const grafikVerisi = useMemo(
    () =>
      veri.Aylar.map((ay, sira) => {
        const onceki = veri.Aylar[sira - 1];
        const satir = {
          ...ay,
          VeriVar: ay.Toplam !== 0,
          DegisimYuzde: onceki?.Toplam ? ((ay.Toplam - onceki.Toplam) / onceki.Toplam) * 100 : null,
          etiket: dayjs()
            .locale(dil)
            .date(1)
            .month(ay.AyNo - 1)
            .format("MMMM"),
        };
        // Verisi olmayan aylarda cubuk cizilmez.
        if (!satir.VeriVar) TUM_ALANLAR.forEach((alan) => (satir[alan] = null));
        return satir;
      }),
    [veri.Aylar, dil]
  );

  const aktarim = (bicim) => ({
    basliklar: [t("yonetimPaneli.maliyet.ay"), ...MALIYET_KATEGORILERI.map((kategori) => t(kategori.etiket)), t("yonetimPaneli.toplam")],
    satirlar: grafikVerisi.map((ay) => [ay.etiket, ...TUM_ALANLAR.map((alan) => bicim.tutar(ay[alan])), bicim.tutar(ay.Toplam)]),
  });

  const yilMenusu = {
    key: "yil",
    icon: <LuCalendarRange size={14} className="text-(--yp-soluk)" />,
    label: t("yonetimPaneli.menu.yilDegistir"),
    children: yilSecenekleri(veri.Yil).map((yil) => ({
      key: `yil-${yil}`,
      label: String(yil),
      icon: yil === veri.Yil ? <LuCheck size={12} /> : <span className="inline-block w-3" />,
      onClick: () => onYilDegisti(yil),
    })),
  };
  const tumVerilerMenusu = {
    key: "tumVeriler",
    icon: <LuList size={14} className="text-(--yp-soluk)" />,
    label: t("yonetimPaneli.menu.tumVerileriGor"),
    onClick: () => detayAc(veri.TumVerilerDrilldown),
  };

  return (
    <Panel
      baslik={t("yonetimPaneli.maliyet.baslik", { yil: veri.Yil })}
      altBaslik={t("yonetimPaneli.maliyet.altBaslik")}
      bilgiKodu="donemselMaliyet"
      aktarim={aktarim}
      ekMenu={[tumVerilerMenusu, yilMenusu]}
      govdeSinifi="flex flex-1 flex-col px-5 py-4"
    >
      <div className="flex shrink-0 grow flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label={t("yonetimPaneli.maliyet.kategoriler")}>
            {MALIYET_KATEGORILERI.map((kategori) => {
              const gorunur = gorunurler.includes(kategori.alan);
              const etiket = t(kategori.etiket);
              return (
                <div key={kategori.alan} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    className={`inline-flex h-4 cursor-pointer items-center gap-1.5 rounded-xs p-0 text-xs font-normal text-(--yp-soluk) hover:bg-(--yp-vurgu) ${gorunur ? "" : "opacity-40"}`}
                    aria-pressed={gorunur}
                    onClick={(event) => setGorunurler((onceki) => gorunurlukDegistir(onceki, kategori.alan, event.shiftKey))}
                  >
                    <span className="h-2.5 w-2.5 rounded-xs" style={{ background: kategori.renk }} />
                    <span className={gorunur ? "" : "line-through"}>{etiket}</span>
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-xs text-(--yp-soluk) hover:bg-(--yp-vurgu)"
                    title={t("yonetimPaneli.maliyet.yalnizGoster", { kategori: etiket })}
                    aria-label={t("yonetimPaneli.maliyet.yalnizGoster", { kategori: etiket })}
                    onClick={() => setGorunurler((onceki) => gorunurlukDegistir(onceki, kategori.alan, true))}
                  >
                    <LuFocus size={12} />
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-3 text-(--yp-soluk) tabular-nums">
            <button
              type="button"
              className={`h-4 cursor-pointer p-0 text-xs font-medium text-(--yp-marka) underline-offset-4 hover:underline ${filtreli ? "" : "invisible"}`}
              tabIndex={filtreli ? 0 : -1}
              aria-hidden={!filtreli}
              onClick={() => setGorunurler(TUM_ALANLAR)}
            >
              {t("yonetimPaneli.maliyet.tumunuGoster")}
            </button>
            <span title={t("yonetimPaneli.maliyet.tumKategoriler")}>
              {t("yonetimPaneli.maliyet.yilToplami")}: <strong className="text-(--yp-on)">{tutar(veri.YilToplami, dil, paraBirimi)}</strong>
            </span>
          </div>
        </div>
        <GrafikAlani yukseklik={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart className="yp-maliyet-grafigi" data={grafikVerisi} margin={{ top: 12, right: 8, left: 0, bottom: 4 }} barCategoryGap="12%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={RENKLER.cizgi} />
              <XAxis
                dataKey="etiket"
                interval={0}
                angle={-50}
                textAnchor="end"
                height={55}
                tick={{ fontSize: 11, fill: RENKLER.soluk, cursor: "pointer" }}
                axisLine={{ stroke: RENKLER.cizgi }}
                tickLine={false}
                onClick={(eksen) => detayAc(grafikVerisi.find((ay) => ay.etiket === eksen?.value)?.NextDrilldown)}
              />
              <YAxis tickFormatter={(deger) => kisaTutar(deger, dil, paraBirimi, t)} tick={{ fontSize: 11, fill: RENKLER.soluk }} axisLine={false} tickLine={false} width={74} />
              <Tooltip content={<GrafikIpucu gorunurler={gorunurler} vurgulanan={vurgulanan} />} cursor={{ fill: RENKLER.zemin, opacity: 0.55 }} />
              {MALIYET_KATEGORILERI.filter((kategori) => gorunurler.includes(kategori.alan)).map((kategori) => (
                <Bar
                  key={kategori.alan}
                  dataKey={kategori.alan}
                  stackId="maliyet"
                  fill={kategori.renk}
                  name={t(kategori.etiket)}
                  isAnimationActive={false}
                  cursor="pointer"
                  onMouseEnter={() => setVurgulanan(kategori.alan)}
                  onMouseLeave={() => setVurgulanan(null)}
                  onClick={(cubuk) => detayAc(cubuk?.payload?.SeriDrilldowns?.[kategori.seri])}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </GrafikAlani>
      </div>
    </Panel>
  );
}

DonemselMaliyetAnalizi.propTypes = {
  veri: PropTypes.shape({
    Yil: PropTypes.number.isRequired,
    YilToplami: PropTypes.number.isRequired,
    TumVerilerDrilldown: PropTypes.object,
    Aylar: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  onYilDegisti: PropTypes.func.isRequired,
};

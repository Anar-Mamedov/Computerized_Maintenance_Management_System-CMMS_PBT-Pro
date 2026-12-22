import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuArrowUpDown, LuChevronLeft, LuChevronRight, LuSearch } from "react-icons/lu";
import DetayHucresi from "./DetayHucresi";
import { AktarimDugmeleri, aktarimSekli } from "./detayOrtak";
import useDetayBicim, { sagaYasliMi } from "./useDetayBicim";
import useGecikmeliGirdi from "./useGecikmeliGirdi";

const SAYFA_DUGMESI =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-(--yp-input) bg-white px-2 text-xs font-medium text-(--yp-on) shadow-sm hover:bg-(--yp-vurgu) disabled:pointer-events-none disabled:opacity-50";

/** Mutabakat toplaminin tipi yanitta ayrica gelmez; ayni tutari tasiyan toplam satiri kolonundan bulunur. */
const mutabakatTipi = ({ Columns, Totals, ReconciledTotal }) => Columns.find((kolon) => sagaYasliMi(kolon.Type) && Totals?.[kolon.Key] === ReconciledTotal)?.Type ?? "number";

/**
 * GetDrilldown'in "table" yaniti: kolonlar, satirlar ve toplam satiri yanittan cizilir; arama, siralama ve sayfalama
 * sunucuda yapilir. Durumlari seviyede saklandigi icin geri donulunce ayni gorunum gelir. `nextDrilldown`'i olan satira
 * tiklamak sonraki seviyeyi acar.
 */
export default function DetayTablosu({ veri, arayuz, onArayuzDegisti, onIlerle, onKayitAc, aktarim }) {
  const { t, i18n } = useTranslation();
  const { degerMetni } = useDetayBicim();
  const kaydirmaKabi = useRef(null);
  const ilkKaydirma = useRef(arayuz.kaydirma);
  const [arama, aramaDegistir] = useGecikmeliGirdi(arayuz.arama, (deger) => onArayuzDegisti({ arama: deger.trim(), sayfa: 1 }));
  const { Columns: kolonlar, Rows: satirlar, Totals: toplamlar, ReconciledLabel, ReconciledTotal } = veri;
  const { Page: sayfa = 1, TotalPages: sayfaSayisi = 1, TotalRecords: kayitSayisi = satirlar.length } = veri.Pagination ?? {};

  // Seviyeye geri donulunce tablo, ayrildigi kaydirma konumundan acilir.
  useEffect(() => {
    if (kaydirmaKabi.current && ilkKaydirma.current > 0) kaydirmaKabi.current.scrollTop = ilkKaydirma.current;
  }, []);

  const sirala = (anahtar) =>
    onArayuzDegisti(
      arayuz.siralamaAlani === anahtar ? { siralamaYonu: arayuz.siralamaYonu === "ASC" ? "DESC" : "ASC", sayfa: 1 } : { siralamaAlani: anahtar, siralamaYonu: "DESC", sayfa: 1 }
    );

  const hizaSinifi = (kolon) => (sagaYasliMi(kolon.Type) ? "text-right tabular-nums" : "text-left");

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-[200px] flex-1 flex-wrap items-center gap-2">
          <div className="relative max-w-xs flex-1">
            <LuSearch size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-(--yp-soluk)" />
            <input
              value={arama}
              onChange={(olay) => aramaDegistir(olay.target.value)}
              placeholder={t("yonetimPaneli.detay.tablodaAra")}
              aria-label={t("yonetimPaneli.detay.listedeAra")}
              className="flex h-8 w-full rounded-md border border-(--yp-input) bg-white py-1 pr-3 pl-8 text-xs text-(--yp-on) shadow-sm outline-none placeholder:text-(--yp-soluk) focus-visible:ring-1 focus-visible:ring-(--yp-marka) md:text-sm"
            />
          </div>
        </div>
        <AktarimDugmeleri aktarim={aktarim} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-3 py-2 text-xs">
        <span className="text-(--yp-soluk)">
          {t("yonetimPaneli.detay.toplamKayitOn")}
          <strong className="text-(--yp-on) tabular-nums">{degerMetni(kayitSayisi, "number")}</strong>
          {t("yonetimPaneli.detay.toplamKayitSon")}
        </span>
        {ReconciledLabel && ReconciledTotal !== null && ReconciledTotal !== undefined && (
          <span className="text-(--yp-soluk)">
            {ReconciledLabel}: <strong className="text-(--yp-on) tabular-nums">{degerMetni(ReconciledTotal, mutabakatTipi(veri))}</strong>
          </span>
        )}
      </div>

      <div
        ref={kaydirmaKabi}
        onScroll={(olay) => {
          const konum = olay.currentTarget.scrollTop;
          if (Math.abs(konum - arayuz.kaydirma) > 40) onArayuzDegisti({ kaydirma: konum });
        }}
        className="min-h-0 flex-1 overflow-auto rounded-md border border-(--yp-cizgi) bg-white"
      >
        {satirlar.length === 0 ? (
          <div className="flex h-44 items-center justify-center text-xs text-(--yp-soluk)">{t("yonetimPaneli.detay.kayitYok")}</div>
        ) : (
          <table className="w-full text-xs" lang={i18n.language}>
            <thead className="sticky top-0 z-10 border-b border-(--yp-cizgi) bg-(--yp-yuzey)">
              <tr className="text-[11px] font-semibold tracking-wider text-(--yp-soluk) uppercase">
                {kolonlar.map((kolon) => (
                  <th key={kolon.Key} className={`px-3 py-2.5 whitespace-nowrap ${hizaSinifi(kolon)}`}>
                    {kolon.Sortable ? (
                      <button
                        type="button"
                        onClick={() => sirala(kolon.Key)}
                        className={`inline-flex cursor-pointer items-center gap-1 normal-case hover:text-(--yp-on) ${sagaYasliMi(kolon.Type) ? "justify-end" : ""}`}
                      >
                        <span>{kolon.Label}</span>
                        <LuArrowUpDown size={12} className="opacity-60" />
                      </button>
                    ) : (
                      kolon.Label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-(--yp-cizgi)/70">
              {satirlar.map((satir, sira) => (
                <tr
                  key={`satir-${sayfa}-${sira}`}
                  onClick={satir.nextDrilldown ? () => onIlerle(satir.nextDrilldown) : undefined}
                  className={`transition-colors ${satir.nextDrilldown ? "cursor-pointer hover:bg-(--yp-marka-soft)/45" : "hover:bg-(--yp-yuzey)"}`}
                >
                  {kolonlar.map((kolon) => (
                    <td key={kolon.Key} className={`px-3 py-2.5 ${hizaSinifi(kolon)}`}>
                      <DetayHucresi kolon={kolon} satir={satir} metin={degerMetni(satir[kolon.Key], kolon.Type)} onKayitAc={onKayitAc} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {toplamlar && Object.keys(toplamlar).length > 0 && (
              <tfoot className="sticky bottom-0 border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey) font-bold">
                <tr>
                  {kolonlar.map((kolon) => (
                    <td key={kolon.Key} className={`px-3 py-2 text-(--yp-on) ${hizaSinifi(kolon)}`}>
                      {kolon.Key in toplamlar ? degerMetni(toplamlar[kolon.Key], kolon.Type) : ""}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>

      {sayfaSayisi > 1 && (
        // Sagdaki bosluk, sag alttaki yardim dugmesinin sayfa dugmelerini kapatmamasi icindir.
        <div className="flex items-center justify-between pt-1 pr-10 text-xs text-(--yp-soluk)">
          <span>
            {t("yonetimPaneli.detay.sayfa")} <strong className="text-(--yp-on)">{sayfa}</strong> / {sayfaSayisi}
          </span>
          <div className="flex items-center gap-1.5">
            <button type="button" className={SAYFA_DUGMESI} disabled={sayfa <= 1} onClick={() => onArayuzDegisti({ sayfa: sayfa - 1 })}>
              <LuChevronLeft size={14} />
              {t("yonetimPaneli.detay.onceki")}
            </button>
            <button type="button" className={SAYFA_DUGMESI} disabled={sayfa >= sayfaSayisi} onClick={() => onArayuzDegisti({ sayfa: sayfa + 1 })}>
              {t("yonetimPaneli.detay.sonraki")}
              <LuChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

DetayTablosu.propTypes = {
  veri: PropTypes.shape({
    Columns: PropTypes.arrayOf(PropTypes.object).isRequired,
    Rows: PropTypes.arrayOf(PropTypes.object).isRequired,
    Totals: PropTypes.object,
    Pagination: PropTypes.object,
    ReconciledLabel: PropTypes.string,
    ReconciledTotal: PropTypes.number,
  }).isRequired,
  arayuz: PropTypes.object.isRequired,
  onArayuzDegisti: PropTypes.func.isRequired,
  onIlerle: PropTypes.func.isRequired,
  onKayitAc: PropTypes.func.isRequired,
  aktarim: aktarimSekli.isRequired,
};

import React, { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { Select } from "antd";
import { useTranslation } from "react-i18next";
import { LuArrowUpDown, LuChevronLeft, LuChevronRight, LuDownload, LuPrinter, LuSearch } from "react-icons/lu";

/** Seviye acildiginda tablonun baslangic arayuz durumu. */
export const BOS_ARAYUZ = { arama: "", siralamaAlani: "", siralamaYonu: "desc", filtre: "all", sayfa: 1, kaydirma: 0 };

export const ARAC_DUGMESI =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-(--yp-input) bg-white px-3 text-xs font-medium whitespace-nowrap text-(--yp-on) shadow-sm transition-colors hover:bg-(--yp-vurgu)";

const SAYFA_DUGMESI =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-(--yp-input) bg-white px-2 text-xs font-medium text-(--yp-on) shadow-sm hover:bg-(--yp-vurgu) disabled:pointer-events-none disabled:opacity-50";

/**
 * Detay seviyelerinin aranabilir, filtrelenebilir, siralanabilir ve sayfali tablosu.
 * Kolon: { anahtar, baslik, deger(satir) (metin; CSV ve yazdirmada da kullanilir), goster(satir) (istege bagli ozel hucre),
 * hiza: "sag", siralamaDegeri(satir), altDeger (toplam satiri), tikla(satir) (hucreye ozel gezinme) }.
 * Arama, siralama ve sayfa durumu seviyede saklanir; geri donulunce ayni gorunum gelir.
 */
export default function DetayTablosu({
  satirlar,
  satirAnahtari,
  kolonlar,
  aramaMetni,
  aramaYerTutucu,
  filtreSecenekleri,
  filtreDegeri,
  ozetEtiketi,
  ozetDegeri,
  arayuz,
  onArayuzDegisti,
  onSatirTikla,
  aktarim,
  sayfaBoyutu = 12,
}) {
  const { t, i18n } = useTranslation();
  const kaydirmaKabi = useRef(null);
  const ilkKaydirma = useRef(arayuz.kaydirma);

  // Seviyeye geri donulunce tablo, ayrildigi kaydirma konumundan acilir.
  useEffect(() => {
    if (kaydirmaKabi.current && ilkKaydirma.current > 0) kaydirmaKabi.current.scrollTop = ilkKaydirma.current;
  }, []);

  const suzulmus = useMemo(() => {
    const aranan = arayuz.arama.trim().toLocaleLowerCase(i18n.language);
    return satirlar.filter((satir) => {
      if (arayuz.filtre && arayuz.filtre !== "all" && filtreDegeri && filtreDegeri(satir) !== arayuz.filtre) return false;
      return !aranan || aramaMetni(satir).toLocaleLowerCase(i18n.language).includes(aranan);
    });
  }, [satirlar, arayuz.arama, arayuz.filtre, filtreDegeri, aramaMetni, i18n.language]);

  const sirali = useMemo(() => {
    const kolon = kolonlar.find((item) => item.anahtar === arayuz.siralamaAlani);
    if (!kolon?.siralamaDegeri) return suzulmus;
    const carpan = arayuz.siralamaYonu === "asc" ? 1 : -1;
    return [...suzulmus].sort((a, b) => {
      const ilk = kolon.siralamaDegeri(a);
      const ikinci = kolon.siralamaDegeri(b);
      if (typeof ilk === "string" && typeof ikinci === "string") return ilk.localeCompare(ikinci, i18n.language) * carpan;
      return (Number(ilk) - Number(ikinci)) * carpan;
    });
  }, [suzulmus, kolonlar, arayuz.siralamaAlani, arayuz.siralamaYonu, i18n.language]);

  const sayfaSayisi = Math.max(1, Math.ceil(sirali.length / sayfaBoyutu));
  const sayfa = Math.min(Math.max(1, arayuz.sayfa), sayfaSayisi);
  const gorunen = sirali.slice((sayfa - 1) * sayfaBoyutu, sayfa * sayfaBoyutu);
  const toplamSatiriVar = kolonlar.some((kolon) => kolon.altDeger !== undefined);
  const degistir = (degisiklik) => onArayuzDegisti({ ...arayuz, ...degisiklik });

  const sirala = (anahtar) =>
    arayuz.siralamaAlani === anahtar
      ? degistir({ siralamaYonu: arayuz.siralamaYonu === "asc" ? "desc" : "asc", sayfa: 1 })
      : degistir({ siralamaAlani: anahtar, siralamaYonu: "desc", sayfa: 1 });

  const hizaSinifi = (kolon) => (kolon.hiza === "sag" ? "text-right" : "text-left");

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-[200px] flex-1 flex-wrap items-center gap-2">
          <div className="relative max-w-xs flex-1">
            <LuSearch size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-(--yp-soluk)" />
            <input
              value={arayuz.arama}
              onChange={(olay) => degistir({ arama: olay.target.value, sayfa: 1 })}
              placeholder={aramaYerTutucu || t("yonetimPaneli.detay.tablodaAra")}
              aria-label={t("yonetimPaneli.detay.listedeAra")}
              className="flex h-8 w-full rounded-md border border-(--yp-input) bg-white py-1 pr-3 pl-8 text-xs text-(--yp-on) shadow-sm outline-none placeholder:text-(--yp-soluk) focus-visible:ring-1 focus-visible:ring-(--yp-marka) md:text-sm"
            />
          </div>
          {filtreSecenekleri?.length > 0 && (
            <Select
              value={arayuz.filtre || "all"}
              onChange={(deger) => degistir({ filtre: deger, sayfa: 1 })}
              options={[{ value: "all", label: t("yonetimPaneli.detay.tumu") }, ...filtreSecenekleri]}
              popupMatchSelectWidth={false}
              rootClassName="yp-acilir"
              className="min-w-[140px] text-xs"
            />
          )}
        </div>
        {aktarim && (
          <div className="flex items-center gap-1.5">
            <button type="button" className={ARAC_DUGMESI} onClick={() => aktarim.csv(sirali)}>
              <LuDownload size={14} />
              <span>{t("yonetimPaneli.detay.csvIndir")}</span>
            </button>
            <button type="button" className={ARAC_DUGMESI} onClick={() => aktarim.yazdir(sirali)}>
              <LuPrinter size={14} />
              <span>{t("yonetimPaneli.menu.yazdir")}</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-3 py-2 text-xs">
        <span className="text-(--yp-soluk)">
          {t("yonetimPaneli.detay.toplamKayitOn")}
          <strong className="text-(--yp-on) tabular-nums">{sirali.length}</strong>
          {t("yonetimPaneli.detay.toplamKayitSon")}
          {sirali.length === satirlar.length ? "" : t("yonetimPaneli.detay.filtrelendi", { adet: satirlar.length })}
        </span>
        {ozetEtiketi && ozetDegeri ? (
          <span className="text-(--yp-soluk)">
            {ozetEtiketi}: <strong className="text-(--yp-on) tabular-nums">{ozetDegeri}</strong>
          </span>
        ) : null}
      </div>

      <div
        ref={kaydirmaKabi}
        onScroll={(olay) => {
          const konum = olay.currentTarget.scrollTop;
          if (Math.abs(konum - arayuz.kaydirma) > 40) degistir({ kaydirma: konum });
        }}
        className="min-h-0 flex-1 overflow-auto rounded-md border border-(--yp-cizgi) bg-white"
      >
        {gorunen.length === 0 ? (
          <div className="flex h-44 items-center justify-center text-xs text-(--yp-soluk)">{t("yonetimPaneli.detay.kayitYok")}</div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 z-10 border-b border-(--yp-cizgi) bg-(--yp-yuzey)">
              <tr className="text-[11px] font-semibold tracking-wider text-(--yp-soluk) uppercase">
                {kolonlar.map((kolon) => (
                  <th key={kolon.anahtar} className={`px-3 py-2.5 whitespace-nowrap ${hizaSinifi(kolon)}`}>
                    {kolon.siralamaDegeri ? (
                      <button
                        type="button"
                        onClick={() => sirala(kolon.anahtar)}
                        className={`inline-flex cursor-pointer items-center gap-1 normal-case hover:text-(--yp-on) ${kolon.hiza === "sag" ? "justify-end" : ""}`}
                      >
                        <span>{kolon.baslik}</span>
                        <LuArrowUpDown size={12} className="opacity-60" />
                      </button>
                    ) : (
                      kolon.baslik
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-(--yp-cizgi)/70">
              {gorunen.map((satir) => (
                <tr
                  key={satirAnahtari(satir)}
                  onClick={onSatirTikla ? () => onSatirTikla(satir) : undefined}
                  className={`transition-colors ${onSatirTikla ? "cursor-pointer hover:bg-(--yp-marka-soft)/45" : "hover:bg-(--yp-yuzey)"}`}
                >
                  {kolonlar.map((kolon) => (
                    <td
                      key={kolon.anahtar}
                      onClick={
                        kolon.tikla
                          ? (olay) => {
                              olay.stopPropagation();
                              kolon.tikla(satir);
                            }
                          : undefined
                      }
                      className={`px-3 py-2.5 ${kolon.hiza === "sag" ? "text-right tabular-nums" : "text-left"}`}
                    >
                      {kolon.goster ? kolon.goster(satir) : kolon.deger(satir)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {toplamSatiriVar && (
              <tfoot className="sticky bottom-0 border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey) font-bold">
                <tr>
                  {kolonlar.map((kolon) => (
                    <td key={kolon.anahtar} className={`px-3 py-2 text-(--yp-on) ${kolon.hiza === "sag" ? "text-right tabular-nums" : "text-left"}`}>
                      {kolon.altDeger ?? ""}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>

      {sayfaSayisi > 1 && (
        <div className="flex items-center justify-between pt-1 text-xs text-(--yp-soluk)">
          <span>
            {t("yonetimPaneli.detay.sayfa")} <strong className="text-(--yp-on)">{sayfa}</strong> / {sayfaSayisi}
          </span>
          <div className="flex items-center gap-1.5">
            <button type="button" className={SAYFA_DUGMESI} disabled={sayfa <= 1} onClick={() => degistir({ sayfa: sayfa - 1 })}>
              <LuChevronLeft size={14} />
              {t("yonetimPaneli.detay.onceki")}
            </button>
            <button type="button" className={SAYFA_DUGMESI} disabled={sayfa >= sayfaSayisi} onClick={() => degistir({ sayfa: sayfa + 1 })}>
              {t("yonetimPaneli.detay.sonraki")}
              <LuChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const kolonSekli = PropTypes.shape({
  anahtar: PropTypes.string.isRequired,
  baslik: PropTypes.string.isRequired,
  deger: PropTypes.func.isRequired,
  goster: PropTypes.func,
  hiza: PropTypes.oneOf(["sol", "sag"]),
  siralamaDegeri: PropTypes.func,
  altDeger: PropTypes.node,
  tikla: PropTypes.func,
});

DetayTablosu.propTypes = {
  satirlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  satirAnahtari: PropTypes.func.isRequired,
  kolonlar: PropTypes.arrayOf(kolonSekli).isRequired,
  aramaMetni: PropTypes.func.isRequired,
  aramaYerTutucu: PropTypes.string,
  filtreSecenekleri: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired })),
  filtreDegeri: PropTypes.func,
  ozetEtiketi: PropTypes.string,
  ozetDegeri: PropTypes.string,
  arayuz: PropTypes.object.isRequired,
  onArayuzDegisti: PropTypes.func.isRequired,
  onSatirTikla: PropTypes.func,
  aktarim: PropTypes.shape({ csv: PropTypes.func.isRequired, yazdir: PropTypes.func.isRequired }),
  sayfaBoyutu: PropTypes.number,
};

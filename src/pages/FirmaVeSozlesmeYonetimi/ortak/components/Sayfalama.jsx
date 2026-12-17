import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { sayiMetni } from "../bicim";
import { SAYFA_BOYUTLARI } from "../sabitler";

/** Tasarımdaki sayfalama satırı: "1–8 / 12 kayıt · 2 seçili", sayfa başına kayıt, önceki / sonraki. */
export default function Sayfalama({ sayfa, sayfaBoyutu, toplam, seciliSayisi, onSayfa, onSayfaBoyutu }) {
  const { t, i18n } = useTranslation();
  const toplamSayfa = Math.max(1, Math.ceil(toplam / sayfaBoyutu));
  const baslangic = toplam === 0 ? 0 : (sayfa - 1) * sayfaBoyutu + 1;
  const bitis = Math.min(sayfa * sayfaBoyutu, toplam);

  return (
    <div className="fs-pagination">
      <span>
        {baslangic}–{bitis} / <strong>{sayiMetni(toplam, i18n.language)}</strong> {t("firmaSozlesme.sayfalama.kayit")}
        {seciliSayisi > 0 && <span className="fs-selected-note"> · {t("firmaSozlesme.sayfalama.secili", { sayi: seciliSayisi })}</span>}
      </span>
      <div>
        <span>{t("firmaSozlesme.sayfalama.sayfaBasina")}</span>
        <select aria-label={t("firmaSozlesme.sayfalama.sayfaBasinaKayit")} value={sayfaBoyutu} onChange={(olay) => onSayfaBoyutu(Number(olay.target.value))}>
          {SAYFA_BOYUTLARI.map((boyut) => (
            <option key={boyut} value={boyut}>
              {boyut}
            </option>
          ))}
        </select>
        <button type="button" className="fs-page-button" aria-label={t("firmaSozlesme.sayfalama.onceki")} disabled={sayfa <= 1} onClick={() => onSayfa(sayfa - 1)}>
          <LuChevronLeft size={16} />
        </button>
        <span className="fs-current-page">{sayfa}</span>
        <span className="fs-page-total">/ {toplamSayfa}</span>
        <button type="button" className="fs-page-button" aria-label={t("firmaSozlesme.sayfalama.sonraki")} disabled={sayfa >= toplamSayfa} onClick={() => onSayfa(sayfa + 1)}>
          <LuChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

Sayfalama.propTypes = {
  sayfa: PropTypes.number.isRequired,
  sayfaBoyutu: PropTypes.number.isRequired,
  toplam: PropTypes.number.isRequired,
  seciliSayisi: PropTypes.number.isRequired,
  onSayfa: PropTypes.func.isRequired,
  onSayfaBoyutu: PropTypes.func.isRequired,
};

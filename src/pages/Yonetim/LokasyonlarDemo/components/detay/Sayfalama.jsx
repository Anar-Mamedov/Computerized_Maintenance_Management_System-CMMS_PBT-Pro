import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { sayi } from "../../bicim";
import { SagOkIkonu, SolOkIkonu } from "../ikonlar";
import { SAYFA_BOYUTU } from "./useSuzgec";

const DUGME_SINIFI = "grid h-7 w-7 place-items-center rounded-md border hover:bg-(--ld-muted) disabled:opacity-40 disabled:hover:bg-transparent";

export default function Sayfalama({ sayfa, toplam, onSayfa }) {
  const { t, i18n } = useTranslation();
  const sayfaSayisi = Math.max(1, Math.ceil(toplam / SAYFA_BOYUTU));
  const ilk = toplam === 0 ? 0 : (sayfa - 1) * SAYFA_BOYUTU + 1;
  const son = Math.min(sayfa * SAYFA_BOYUTU, toplam);

  return (
    <div className="flex shrink-0 items-center justify-between gap-3 text-xs text-(--ld-soluk)">
      <span>{t("lokasyonlarDemo.sayfalama.aralik", { ilk: sayi(ilk, i18n.language), son: sayi(son, i18n.language), toplam: sayi(toplam, i18n.language) })}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={DUGME_SINIFI} disabled={sayfa <= 1} onClick={() => onSayfa(sayfa - 1)} aria-label={t("lokasyonlarDemo.sayfalama.onceki")}>
          <SolOkIkonu className="h-3.5 w-3.5" />
        </button>
        <span className="tabular-nums">{t("lokasyonlarDemo.sayfalama.sayfa", { sayfa, sayfaSayisi })}</span>
        <button type="button" className={DUGME_SINIFI} disabled={sayfa >= sayfaSayisi} onClick={() => onSayfa(sayfa + 1)} aria-label={t("lokasyonlarDemo.sayfalama.sonraki")}>
          <SagOkIkonu className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

Sayfalama.propTypes = { sayfa: PropTypes.number.isRequired, toplam: PropTypes.number.isRequired, onSayfa: PropTypes.func.isRequired };

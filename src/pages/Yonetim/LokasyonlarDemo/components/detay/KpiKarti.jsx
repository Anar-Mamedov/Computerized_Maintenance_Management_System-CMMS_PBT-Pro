import React from "react";
import PropTypes from "prop-types";

const TON_SINIFLARI = {
  notr: "text-(--ld-on)",
  basari: "text-(--ld-basari)",
  bilgi: "text-(--ld-bilgi)",
  uyari: "text-(--ld-uyari)",
  tehlike: "text-(--ld-tehlike)",
};

/** Sekmelerin üstündeki sayı kartı. `onClick` verilirse tabloyu süzen bir düğme olur, `aktif` seçili olanı gösterir. */
export default function KpiKarti({ ikon: Ikon, deger, etiket, ton = "notr", aktif = false, onClick }) {
  const kapSinifi = "flex min-w-0 items-center gap-3 rounded-md border bg-(--ld-kart) px-4 py-3 text-left";
  const icerik = (
    <>
      <Ikon className={`h-4 w-4 shrink-0 ${ton === "notr" ? "text-(--ld-soluk)" : TON_SINIFLARI[ton]}`} kalinlik={1.6} />
      <span className="min-w-0">
        <span className={`block text-xl leading-tight font-bold tabular-nums ${TON_SINIFLARI[ton]}`}>{deger}</span>
        <span className="block truncate text-xs text-(--ld-soluk)">{etiket}</span>
      </span>
    </>
  );

  if (!onClick) return <div className={kapSinifi}>{icerik}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={aktif}
      className={`${kapSinifi} transition-colors focus-visible:outline-2 focus-visible:outline-(--ld-ana) ${
        aktif ? "border-(--ld-ana) bg-(--ld-vurgu) ring-1 ring-(--ld-ana)" : "hover:bg-(--ld-muted)"
      }`}
    >
      {icerik}
    </button>
  );
}

KpiKarti.propTypes = {
  ikon: PropTypes.elementType.isRequired,
  deger: PropTypes.string.isRequired,
  etiket: PropTypes.string.isRequired,
  ton: PropTypes.oneOf(Object.keys(TON_SINIFLARI)),
  aktif: PropTypes.bool,
  onClick: PropTypes.func,
};

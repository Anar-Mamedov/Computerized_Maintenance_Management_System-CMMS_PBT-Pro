import React from "react";
import PropTypes from "prop-types";

const TON_SINIFLARI = {
  notr: "bg-(--ld-muted) text-(--ld-soluk)",
  basari: "bg-(--ld-basari-soft) text-(--ld-basari)",
  bilgi: "bg-(--ld-bilgi-soft) text-(--ld-bilgi)",
  uyari: "bg-(--ld-uyari-soft) text-(--ld-uyari)",
  tehlike: "bg-(--ld-tehlike-soft) text-(--ld-tehlike)",
};

export default function Rozet({ ton, children }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${TON_SINIFLARI[ton]}`}>{children}</span>;
}

Rozet.propTypes = { ton: PropTypes.oneOf(Object.keys(TON_SINIFLARI)).isRequired, children: PropTypes.node.isRequired };

import React from "react";
import PropTypes from "prop-types";

const TUR_SINIFLARI = {
  birincil: "bg-(--ld-ana) text-(--ld-ana-on) shadow hover:bg-(--ld-ana)/90",
  cerceveli: "border border-(--ld-input) bg-(--ld-zemin) shadow-sm hover:bg-(--ld-vurgu)",
};

/** Form ve silme onayının alt düğmeleri. */
export default function Dugme({ tur = "birincil", submit = false, onClick, children }) {
  return (
    <button
      type={submit ? "submit" : "button"}
      onClick={onClick}
      className={`inline-flex h-9 items-center justify-center rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-1 focus-visible:ring-(--ld-ana) focus-visible:outline-hidden ${TUR_SINIFLARI[tur]}`}
    >
      {children}
    </button>
  );
}

Dugme.propTypes = {
  tur: PropTypes.oneOf(Object.keys(TUR_SINIFLARI)),
  submit: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node.isRequired,
};

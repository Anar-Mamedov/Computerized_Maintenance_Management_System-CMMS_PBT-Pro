import React from "react";
import PropTypes from "prop-types";
import { LuChevronsUpDown } from "react-icons/lu";

/** Kolon başlığındaki sıralama düğmesi; aynı kolona tekrar basınca yön değişir (sunucu tarafı sıralama). */
export default function SiralamaDugmesi({ etiket, alan, siralama, onSirala }) {
  const aktif = siralama.SortField === alan;
  return (
    <button
      type="button"
      className="fs-sort-button"
      onClick={(olay) => {
        olay.stopPropagation();
        onSirala({ SortField: alan, SortDir: aktif && siralama.SortDir === "asc" ? "desc" : "asc" });
      }}
    >
      {etiket}
      <LuChevronsUpDown size={12} />
    </button>
  );
}

SiralamaDugmesi.propTypes = {
  etiket: PropTypes.string.isRequired,
  alan: PropTypes.string.isRequired,
  siralama: PropTypes.shape({ SortField: PropTypes.string, SortDir: PropTypes.string }).isRequired,
  onSirala: PropTypes.func.isRequired,
};

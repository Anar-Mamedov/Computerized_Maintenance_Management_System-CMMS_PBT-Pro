import React from "react";
import PropTypes from "prop-types";
import { LuCheck } from "react-icons/lu";

/** Tasarımdaki boş durum kutusu. */
export default function BosDurum({ baslik, metin }) {
  return (
    <div className="fs-empty-state">
      <div className="fs-empty-icon">
        <LuCheck size={23} />
      </div>
      <strong>{baslik}</strong>
      {metin && <p>{metin}</p>}
    </div>
  );
}

BosDurum.propTypes = { baslik: PropTypes.string.isRequired, metin: PropTypes.string };

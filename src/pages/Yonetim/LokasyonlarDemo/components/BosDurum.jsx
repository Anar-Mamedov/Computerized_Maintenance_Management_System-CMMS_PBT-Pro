import React from "react";
import PropTypes from "prop-types";
import { BosKutuIkonu } from "./ikonlar";

export default function BosDurum({ mesaj }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center text-(--ld-soluk)">
      <BosKutuIkonu className="h-6 w-6" kalinlik={1.4} />
      <p>{mesaj}</p>
    </div>
  );
}

BosDurum.propTypes = { mesaj: PropTypes.string.isRequired };

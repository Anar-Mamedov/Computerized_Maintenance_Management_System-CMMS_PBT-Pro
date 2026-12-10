import PropTypes from "prop-types";

/** Detay seviyesi icerik bilesenlerinin ortak prop'lari (DetayPenceresi verir). */
export const icerikPropTipleri = {
  seviye: PropTypes.shape({
    id: PropTypes.number.isRequired,
    Tur: PropTypes.string.isRequired,
    istek: PropTypes.object.isRequired,
  }).isRequired,
  veri: PropTypes.object.isRequired,
  ilerle: PropTypes.func.isRequired,
  arayuz: PropTypes.object.isRequired,
  onArayuzDegisti: PropTypes.func.isRequired,
  istekGuncelle: PropTypes.func.isRequired,
  aktarim: PropTypes.func.isRequired,
  bilgiAc: PropTypes.func.isRequired,
};

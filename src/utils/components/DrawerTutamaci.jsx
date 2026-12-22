import React, { useRef } from "react";
import PropTypes from "prop-types";
import { theme } from "antd";
import { useTranslation } from "react-i18next";

const EN_AZ_GENISLIK = 480;

const genisligiSinirla = (piksel) => Math.round(Math.min(Math.max(piksel, EN_AZ_GENISLIK), window.innerWidth));

/**
 * Sagdan acilan drawer'in sol kenarindaki genislik tutamaci; konumlandirilmis drawer kutusunun dogrudan cocugu olmalidir.
 * Suruklerken genislik dogrudan kutuya yazilir, boylece icerideki agir formlar her harekette yeniden cizilmez.
 * Birakinca son genislik (px) `onDegisti` ile bildirilir.
 */
export default function DrawerTutamaci({ onDegisti }) {
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const surukleme = useRef(null);

  const basla = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const kutu = event.currentTarget.parentElement;
    kutu.style.transition = "none";
    surukleme.current = { kutu, baslangicX: event.clientX, baslangicGenisligi: kutu.offsetWidth, genislik: null };
  };

  const surukle = (event) => {
    if (!surukleme.current) return;
    const { kutu, baslangicX, baslangicGenisligi } = surukleme.current;
    const genislik = genisligiSinirla(baslangicGenisligi + baslangicX - event.clientX);
    kutu.style.width = `${genislik}px`;
    surukleme.current.genislik = genislik;
  };

  const bitir = () => {
    if (!surukleme.current) return;
    const { kutu, genislik } = surukleme.current;
    surukleme.current = null;
    kutu.style.transition = "";
    if (genislik) onDegisti(genislik);
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={t("genisligiAyarla")}
      title={t("genisligiAyarla")}
      className="group pointer-events-auto absolute inset-y-0 left-[-6px] z-30 hidden w-[12px] cursor-col-resize touch-none items-center justify-center sm:flex"
      onPointerDown={basla}
      onPointerMove={surukle}
      onPointerUp={bitir}
      onPointerCancel={bitir}
    >
      <span className="h-[48px] w-[4px] rounded-full opacity-55 transition-opacity group-hover:opacity-100 group-active:opacity-100" style={{ background: token.colorPrimary }} />
    </div>
  );
}

DrawerTutamaci.propTypes = {
  onDegisti: PropTypes.func.isRequired,
};

import React, { useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useSortable } from "@dnd-kit/sortable";
import { useTranslation } from "react-i18next";
import { LuGripVertical, LuRotateCcw } from "react-icons/lu";
import { KartBoyutuBaglami } from "../kartBoyutuBaglami";
import { TOPLAM_KOLON } from "../kartYerlesimi";
import BoyutTutamaci from "./BoyutTutamaci";

/** Kartlar arasi bosluk hucre ic boslugudur; satirin basinda ve sonunda bosluk kalmayacak sekilde konuma gore paylastirilir. */
const hucreStili = ({ genislik, baslangic, satir, bosluk }) => ({
  gridColumn: `span ${genislik}`,
  paddingTop: satir === 0 ? 0 : bosluk,
  paddingLeft: (bosluk * baslangic) / TOPLAM_KOLON,
  paddingRight: (bosluk * (TOPLAM_KOLON - baslangic - genislik)) / TOPLAM_KOLON,
});

/** Tasinan kart birakilinca nereye girecegi: ilerideki karttan sonra, gerideki karttan once. Tam satir kartlarda cizgi yataydir. */
const birakmaCizgisi = (tamSatir, ileri) => {
  if (tamSatir) return ileri ? "yp-birakma-alt" : "yp-birakma-ust";
  return ileri ? "yp-birakma-sag" : "yp-birakma-sol";
};

/**
 * Izgaradaki tek kart. Duzenleme modunda icerigin uzerini kaplayan katmandan surukenir, kenarlarindan boyutlandirilir;
 * mod kapaliyken yalnizca icerik gorunur. Icerik mod degisince yeniden kurulmaz.
 */
export default function DuzenlenebilirKart({ kart, baslik, yukseklik, duzenleniyor, genislikAyarlanabilir, boyutuDegisti, onBoyutlandirmaBasla, onBoyutuSifirla, children }) {
  const { t } = useTranslation();
  const kutuRef = useRef(null);
  const { attributes, listeners, setNodeRef, isDragging, isOver, activeIndex, index } = useSortable({ id: kart.anahtar, disabled: !duzenleniyor });
  const { satirdaYukseklikVar } = kart;
  const boyut = useMemo(() => ({ yukseklikVar: Boolean(yukseklik), satirdaYukseklikVar }), [yukseklik, satirdaYukseklikVar]);
  const tutamacaBasildi = (eksen, event) => onBoyutlandirmaBasla(kart, kutuRef.current, eksen, event);

  return (
    <div ref={setNodeRef} className="min-w-0" style={hucreStili(kart)}>
      <div ref={kutuRef} className="relative" style={{ height: yukseklik ?? "100%" }}>
        <KartBoyutuBaglami.Provider value={boyut}>{children}</KartBoyutuBaglami.Provider>
        {duzenleniyor && (
          <>
            <div
              {...attributes}
              {...listeners}
              aria-label={`${t("suruklemeTutamaci")}: ${baslik}`}
              className={`yp-kart-katmani ${isDragging ? "yp-kart-tasiniyor" : ""} ${isOver && !isDragging ? birakmaCizgisi(kart.genislik === TOPLAM_KOLON, activeIndex < index) : ""}`}
            >
              <span className="yp-kart-kulpu">
                <LuGripVertical size={14} />
              </span>
            </div>
            {boyutuDegisti && (
              <button
                type="button"
                title={t("boyutuSifirla")}
                aria-label={`${t("boyutuSifirla")}: ${baslik}`}
                onClick={() => onBoyutuSifirla(kart.anahtar)}
                className="absolute -top-2.5 right-3 z-30 inline-flex h-5 w-7 cursor-pointer items-center justify-center rounded-full bg-(--yp-marka) text-white"
              >
                <LuRotateCcw size={12} />
              </button>
            )}
            {genislikAyarlanabilir && <BoyutTutamaci eksen="x" etiket={t("genisligiAyarla")} onBasla={tutamacaBasildi} />}
            <BoyutTutamaci eksen="y" etiket={t("yuksekligiAyarla")} onBasla={tutamacaBasildi} />
            {genislikAyarlanabilir && <BoyutTutamaci eksen="xy" etiket={t("boyutuAyarla")} onBasla={tutamacaBasildi} />}
          </>
        )}
      </div>
    </div>
  );
}

DuzenlenebilirKart.propTypes = {
  kart: PropTypes.shape({
    anahtar: PropTypes.string.isRequired,
    genislik: PropTypes.number.isRequired,
    baslangic: PropTypes.number.isRequired,
    satir: PropTypes.number.isRequired,
    bosluk: PropTypes.number.isRequired,
    satirdaYukseklikVar: PropTypes.bool.isRequired,
  }).isRequired,
  baslik: PropTypes.string.isRequired,
  yukseklik: PropTypes.number,
  duzenleniyor: PropTypes.bool.isRequired,
  genislikAyarlanabilir: PropTypes.bool.isRequired,
  boyutuDegisti: PropTypes.bool.isRequired,
  onBoyutlandirmaBasla: PropTypes.func.isRequired,
  onBoyutuSifirla: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

import React, { useRef, useState } from "react";
import PropTypes from "prop-types";
import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, pointerWithin, useSensor, useSensors } from "@dnd-kit/core";
import { snapCenterToCursor } from "@dnd-kit/modifiers";
import { SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { LuGripVertical } from "react-icons/lu";
import { KARTLAR, TOPLAM_KOLON, genisligiUygula, kartlariDiz, yuksekligeOturt } from "../kartYerlesimi";
import useMedyaSorgusu from "../useMedyaSorgusu";
import DuzenlenebilirKart from "./DuzenlenebilirKart";

/** Tutamaca basip oynatmadan birakmak boyutu degistirmesin (px). */
const EN_AZ_OYNAMA = 3;

/** Isaretcinin altindaki kart hedeftir; klavyeyle tasirken en yakin kart. */
const hedefBul = (args) => {
  const altindakiler = pointerWithin(args);
  return altindakiler.length ? altindakiler : closestCenter(args);
};

/** Boyutlari farkli kartlar suruklerken yer degistirmez; birakilacak yer cizgiyle gosterilir. */
const kartlarSabitKalir = () => null;

/**
 * Yonetim perspektifinin kart izgarasi. `kartlar` { [anahtar]: { baslik, icerik } }, `yerlesim` useKartYerlesimi sonucudur.
 * Kullanicinin verdigi genislikler genis ekranda (xl) uygulanir; daha dar ekranda kartlar bugunku gibi alt alta dizilir.
 */
export default function KartIzgarasi({ kartlar, yerlesim, duzenleniyor }) {
  const izgaraRef = useRef(null);
  const [tasinan, setTasinan] = useState(null);
  const genisEkran = useMedyaSorgusu("(min-width: 80rem)");
  const ortaEkran = useMedyaSorgusu("(min-width: 40rem)");
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const { sira, genislikler, yukseklikler } = yerlesim;

  const genislikBul = (anahtar) => {
    if (genisEkran) return genislikler[anahtar] ?? KARTLAR[anahtar].genislik;
    return KARTLAR[anahtar].kpi && ortaEkran ? TOPLAM_KOLON / 2 : TOPLAM_KOLON;
  };
  const dizilim = kartlariDiz(sira, genislikBul, yukseklikler);

  /** Basildigi andaki dizilimi temel alir; donen fonksiyon isaretcinin yerine gore boyutu gunceller. */
  const boyutlandirmayaBasla = (kart, kutu, eksen, basildi) => {
    const { right, bottom } = kutu.getBoundingClientRect();
    const kavrama = { x: right - basildi.clientX, y: bottom - basildi.clientY };
    const kolonPikseli = (izgaraRef.current.offsetWidth + kart.bosluk) / TOPLAM_KOLON;
    let oynadi = false;
    let sonBoyut = "";

    return ({ clientX, clientY }) => {
      oynadi = oynadi || Math.hypot(clientX - basildi.clientX, clientY - basildi.clientY) > EN_AZ_OYNAMA;
      if (!oynadi) return;
      const { left, top } = kutu.getBoundingClientRect();
      const boyut = {
        genislikler: eksen === "y" ? {} : genisligiUygula(dizilim, kart, (clientX + kavrama.x - left + kart.bosluk) / kolonPikseli),
        yukseklikler: eksen === "x" ? {} : { [kart.anahtar]: yuksekligeOturt(kart.anahtar, clientY + kavrama.y - top) },
      };
      // Boyut adim adim degisir; ayni adimda kalindikca paneller yeniden cizilmez.
      if (JSON.stringify(boyut) === sonBoyut) return;
      sonBoyut = JSON.stringify(boyut);
      yerlesim.boyutlariDegistir(boyut);
    };
  };

  const birakildi = ({ active, over }) => {
    setTasinan(null);
    if (over && active.id !== over.id) yerlesim.tasi(active.id, over.id);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={hedefBul} onDragStart={({ active }) => setTasinan(active.id)} onDragEnd={birakildi} onDragCancel={() => setTasinan(null)}>
      <SortableContext items={sira} strategy={kartlarSabitKalir}>
        <div ref={izgaraRef} className="grid" style={{ gridTemplateColumns: `repeat(${TOPLAM_KOLON}, minmax(0, 1fr))` }}>
          {dizilim.map((kart) => (
            <DuzenlenebilirKart
              key={kart.anahtar}
              kart={kart}
              baslik={kartlar[kart.anahtar].baslik}
              yukseklik={yukseklikler[kart.anahtar]}
              duzenleniyor={duzenleniyor}
              genislikAyarlanabilir={genisEkran}
              boyutuDegisti={Boolean((genisEkran && genislikler[kart.anahtar]) || yukseklikler[kart.anahtar])}
              onBoyutlandirmaBasla={boyutlandirmayaBasla}
              onBoyutuSifirla={yerlesim.boyutuSifirla}
            >
              {kartlar[kart.anahtar].icerik}
            </DuzenlenebilirKart>
          ))}
        </div>
      </SortableContext>
      <DragOverlay dropAnimation={null} modifiers={[snapCenterToCursor]}>
        {tasinan && (
          <div className="flex h-full cursor-grabbing items-center justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-(--yp-marka) px-3 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-md">
              <LuGripVertical size={14} />
              {kartlar[tasinan].baslik}
            </span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

KartIzgarasi.propTypes = {
  kartlar: PropTypes.objectOf(PropTypes.shape({ baslik: PropTypes.string.isRequired, icerik: PropTypes.node.isRequired })).isRequired,
  yerlesim: PropTypes.shape({
    sira: PropTypes.arrayOf(PropTypes.string).isRequired,
    genislikler: PropTypes.objectOf(PropTypes.number).isRequired,
    yukseklikler: PropTypes.objectOf(PropTypes.number).isRequired,
    tasi: PropTypes.func.isRequired,
    boyutlariDegistir: PropTypes.func.isRequired,
    boyutuSifirla: PropTypes.func.isRequired,
  }).isRequired,
  duzenleniyor: PropTypes.bool.isRequired,
};

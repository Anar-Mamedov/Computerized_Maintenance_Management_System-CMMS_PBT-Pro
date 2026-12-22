import React from "react";
import PropTypes from "prop-types";
import { kayitAcilabilirMi } from "./KayitModali";

/** Hucredeki kod programda acilabilen bir kayitsa { tur, id }; degilse null (ID yok, deger "-" ya da turun ekrani yok). */
const baglantiKaydi = (kolon, satir) => {
  const deger = satir[kolon.Key];
  if (!kolon.Clickable || !kolon.LinkIdKey || !deger || deger === "-") return null;
  const id = Number(satir[kolon.LinkIdKey]);
  const tur = kolon.LinkEntityType === "auto" ? satir.entityType : kolon.LinkEntityType;
  return id > 0 && kayitAcilabilirMi(tur) ? { tur, id } : null;
};

/** Tablo hucresi: mavi kod programdaki kayit ekranini acar (satir tiklamasini tetiklemez), digerleri bicimli metindir. */
export default function DetayHucresi({ kolon, satir, metin, onKayitAc }) {
  const kayit = baglantiKaydi(kolon, satir);
  if (kayit) {
    return (
      <button
        type="button"
        onClick={(olay) => {
          olay.stopPropagation();
          onKayitAc({ ...kayit, kod: String(satir[kolon.Key]) });
        }}
        className="inline-flex h-auto cursor-pointer items-center p-0 text-left font-mono text-xs font-medium text-blue-600 hover:underline"
      >
        {metin}
      </button>
    );
  }
  // Gecikme / gun rozetleri kritik renkte, durum metinleri duz yazilir.
  if (kolon.Type === "badge" && kolon.Key !== "durum") return <span className="font-bold text-(--yp-kritik)">{metin}</span>;
  return metin;
}

DetayHucresi.propTypes = {
  kolon: PropTypes.shape({
    Key: PropTypes.string.isRequired,
    Type: PropTypes.string,
    Clickable: PropTypes.bool,
    LinkEntityType: PropTypes.string,
    LinkIdKey: PropTypes.string,
  }).isRequired,
  satir: PropTypes.object.isRequired,
  metin: PropTypes.string.isRequired,
  onKayitAc: PropTypes.func.isRequired,
};

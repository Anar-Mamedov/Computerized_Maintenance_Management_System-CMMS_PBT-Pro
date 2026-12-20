import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Drawer, Grid } from "antd";
import { useTranslation } from "react-i18next";
import { KAYITLAR } from "../veri/demoVeri";
import { lokasyonDetayi } from "../veri/lokasyonHesaplari";
import { useAnaRenk } from "../tema";
import { KapatIkonu, KonumIkonu } from "./ikonlar";
import Rozet from "./Rozet";
import BelgelerSekmesi from "./detay/BelgelerSekmesi";
import DepolarSekmesi from "./detay/DepolarSekmesi";
import EkipmanlarSekmesi from "./detay/EkipmanlarSekmesi";
import PersonellerSekmesi from "./detay/PersonellerSekmesi";
import ProjelerSekmesi from "./detay/ProjelerSekmesi";
import TanklarSekmesi from "./detay/TanklarSekmesi";

const SEKMELER = ["ekipman", "personel", "depo", "tank", "proje", "belge"];

const DRAWER_STILLERI = { body: { padding: 0 }, mask: { background: "oklch(25% 0.025 260 / 0.45)" } };

function SekmeIcerigi({ sekme, detay }) {
  if (sekme === "ekipman") return <EkipmanlarSekmesi ekipmanlar={detay.ekipmanlar} />;
  if (sekme === "personel") return <PersonellerSekmesi personeller={detay.personeller} gruplar={detay.personelGruplari} />;
  if (sekme === "depo") return <DepolarSekmesi depolar={detay.depolar} ozet={detay.depoOzeti} />;
  if (sekme === "tank") return <TanklarSekmesi tanklar={detay.tanklar} />;
  if (sekme === "proje") return <ProjelerSekmesi projeler={detay.projeler} />;
  return <BelgelerSekmesi belgeler={detay.belgeler} />;
}

SekmeIcerigi.propTypes = { sekme: PropTypes.oneOf(SEKMELER).isRequired, detay: PropTypes.object.isRequired };

function DetayIcerigi({ lokasyonlar, lokasyon, sekme, onSekme, onKapat }) {
  const { t } = useTranslation();
  const detay = useMemo(() => lokasyonDetayi(lokasyonlar, KAYITLAR, lokasyon.id), [lokasyonlar, lokasyon.id]);
  const ustLokasyon = lokasyonlar.find(({ id }) => id === lokasyon.ustId);

  const okTusu = (olay) => {
    const yon = { ArrowRight: 1, ArrowLeft: -1 }[olay.key];
    if (!yon) return;
    const yeniSekme = SEKMELER[(SEKMELER.indexOf(sekme) + yon + SEKMELER.length) % SEKMELER.length];
    onSekme(yeniSekme);
    document.getElementById(`ld-sekme-${yeniSekme}`).focus();
  };

  return (
    <div className="flex h-full flex-col border-l">
      <header className="flex shrink-0 items-start gap-3 px-6 pt-5">
        <KonumIkonu className="mt-0.5 h-5 w-5 shrink-0 text-(--ld-ana)" kalinlik={1.7} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-bold">{lokasyon.ad}</h2>
          {ustLokasyon && <p className="truncate text-(--ld-soluk)">{ustLokasyon.ad}</p>}
        </div>
        <Rozet ton={lokasyon.aktif ? "basari" : "notr"}>{t(lokasyon.aktif ? "lokasyonlarDemo.aktif" : "lokasyonlarDemo.pasif")}</Rozet>
        <button
          type="button"
          onClick={onKapat}
          aria-label={t("lokasyonlarDemo.kapat")}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-(--ld-soluk) hover:bg-(--ld-muted) hover:text-(--ld-on) focus-visible:outline-2 focus-visible:outline-(--ld-ana)"
        >
          <KapatIkonu className="h-4 w-4" />
        </button>
      </header>
      <div role="tablist" aria-label={t("lokasyonlarDemo.detay.sekmeler")} onKeyDown={okTusu} className="mt-3 flex shrink-0 gap-5 overflow-x-auto overflow-y-hidden border-b px-6">
        {SEKMELER.map((id) => (
          <button
            key={id}
            id={`ld-sekme-${id}`}
            type="button"
            role="tab"
            aria-selected={sekme === id}
            aria-controls="ld-sekme-icerigi"
            tabIndex={sekme === id ? 0 : -1}
            onClick={() => onSekme(id)}
            className={`-mb-px border-b-2 px-0.5 pt-1 pb-2.5 text-[13px] whitespace-nowrap focus-visible:text-(--ld-ana) focus-visible:outline-hidden ${
              sekme === id ? "border-(--ld-ana) font-bold text-(--ld-on)" : "border-transparent text-(--ld-soluk) hover:text-(--ld-on)"
            }`}
          >
            {t(`lokasyonlarDemo.detay.sekme.${id}`)}
          </button>
        ))}
      </div>
      <div id="ld-sekme-icerigi" role="tabpanel" aria-labelledby={`ld-sekme-${sekme}`} className="flex min-h-0 flex-1 flex-col px-6 py-5">
        <SekmeIcerigi sekme={sekme} detay={detay} />
      </div>
    </div>
  );
}

DetayIcerigi.propTypes = {
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  lokasyon: PropTypes.object.isRequired,
  sekme: PropTypes.oneOf(SEKMELER).isRequired,
  onSekme: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};

/** Sayılara tıklanınca sağdan açılan pencere: lokasyon ve alt lokasyonlarına bağlı kayıtlar, altı sekmede. */
export default function LokasyonDetayi({ acik, lokasyonlar, lokasyonId, sekme, onSekme, onKapat }) {
  const { lg } = Grid.useBreakpoint();
  const anaRenk = useAnaRenk();
  const lokasyon = lokasyonlar.find(({ id }) => id === lokasyonId);

  return (
    <Drawer
      rootClassName="ld-tokenlar"
      rootStyle={anaRenk}
      styles={DRAWER_STILLERI}
      width={lg ? "min(78vw, 1400px)" : "100%"}
      closable={false}
      destroyOnClose
      open={acik}
      onClose={onKapat}
    >
      {lokasyon && <DetayIcerigi lokasyonlar={lokasyonlar} lokasyon={lokasyon} sekme={sekme} onSekme={onSekme} onKapat={onKapat} />}
    </Drawer>
  );
}

LokasyonDetayi.propTypes = {
  acik: PropTypes.bool.isRequired,
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  lokasyonId: PropTypes.string,
  sekme: PropTypes.oneOf(SEKMELER).isRequired,
  onSekme: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};

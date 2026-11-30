import React from "react";
import { t } from "i18next";
import LokasyonTablo from "../../../../../utils/components/LokasyonTablo";
import MachineFilter from "./MachineFilter";
import ZamanAraligi from "./ZamanAraligi";

export default function Filters({ onChange }) {
  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <ZamanAraligi
        onChange={(type, value) => onChange(type, value)}
      />

      {/* Gövdeye AracYakitListeFiltreDTO.LokasyonIds olarak TB_LOKASYON_ID dizisi gider. */}
      <div style={{ width: "200px" }}>
        <LokasyonTablo
          multiple
          lokasyonFieldName="lokasyonTanim"
          lokasyonIdFieldName="lokasyonIds"
          placeholder={t("lokasyon")}
          onSubmit={(secilenler) => onChange("LokasyonIds", secilenler.map((lokasyon) => lokasyon.key))}
          onClear={() => onChange("LokasyonIds", [])}
        />
      </div>

      <MachineFilter
        onSubmit={(newIds) => onChange("EkipmanIds", newIds)}
      />
    </div>
  );
}

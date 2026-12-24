import { createContext, useContext } from "react";

/** Panellerin tam ekran ve yazdirma ciktilarinda kullandigi secili lokasyon ve donem etiketleri. */
export const PanelBaglami = createContext({ lokasyonEtiketi: "", donemEtiketi: "" });

export const usePanelBaglami = () => useContext(PanelBaglami);

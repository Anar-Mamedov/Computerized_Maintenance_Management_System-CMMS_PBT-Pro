import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import BosDurum from "../BosDurum";
import TankKarti from "./TankKarti";

export default function TanklarSekmesi({ tanklar }) {
  const { t } = useTranslation();
  if (tanklar.length === 0) return <BosDurum mesaj={t("lokasyonlarDemo.tank.yok")} />;
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <div className="grid gap-4 xl:grid-cols-2">
        {tanklar.map((tank) => (
          <TankKarti key={tank.id} tank={tank} />
        ))}
      </div>
    </div>
  );
}

TanklarSekmesi.propTypes = { tanklar: PropTypes.arrayOf(PropTypes.object).isRequired };

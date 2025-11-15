import React, { useState } from "react";
import TablaValores from "./TablaValores.jsx";
import GrafDistribuccionNormal from "./GrafDistribuccionNormal.jsx";

export default function App() {
  // Estado compartido de observaciones
  const [observaciones, setObservaciones] = useState([
    { vc: 110, vr: 110 },
    { vc: 140, vr: 150 },
    { vc: 110, vr: 90 },
    { vc: 100, vr: 100 },
    { vc: 120, vr: 130 },
    { vc: 140, vr: 120 },
    { vc: 70, vr: 65 },
    { vc: 100, vr: 105 },
    { vc: 160, vr: 140 },
    { vc: 125, vr: 115 },
    { vc: 110, vr: 115 },
    { vc: 125, vr: 125 },
    { vc: 100, vr: 100 },
    { vc: 55, vr: 65 },
    { vc: 160, vr: 150 },
  ]);

  // Cálculos
  const n = observaciones.length;
  const eaArr = observaciones.map((obs) => (parseFloat(obs.vc) || 0) - (parseFloat(obs.vr) || 0));
  const es = eaArr.reduce((sum, ea) => sum + ea, 0) / n;
  const sumEA2 = eaArr.reduce((sum, ea) => sum + ea * ea, 0);
  const sumEA = eaArr.reduce((sum, ea) => sum + ea, 0);
  const sd = n > 1 ? Math.sqrt((sumEA2 - (sumEA * sumEA) / n) / (n - 1)) : 0;

  // Función para actualizar observaciones desde la tabla
  const handleObservacionesChange = (nuevasObs) => {
    setObservaciones(nuevasObs);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        {/* Tabla de valores */}
        <div className="flex-1">
          <TablaValores
            observaciones={observaciones}
            setObservaciones={handleObservacionesChange}
            mostrarBotonAgregar={true}
          />
        </div>
        {/* Gráfica al costado */}
        <div className="flex-1 flex items-start">
          <GrafDistribuccionNormal
            es={es}
            eaArr={eaArr}
            n={n}
            sd={sd}
          />
        </div>
      </div>
    </div>
  );
}
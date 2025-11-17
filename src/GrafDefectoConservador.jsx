import React from "react";
import {
  ScatterChart,
  Scatter,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Label,
} from "recharts";

export default function GrafDefectoConservador({ observaciones = [] }) {
  // Extraer datos: X = VR, Y = VC
  const datos = observaciones
    .map((obs) => ({
      vr: parseFloat(obs.vr) || 0,
      vc: parseFloat(obs.vc) || 0,
    }))
    .filter((d) => !isNaN(d.vr) && !isNaN(d.vc));

  if (datos.length < 2) {
    return (
      <div className="flex flex-col items-center w-full">
        <h1 className="text-2xl font-semibold mb-4">Defecto Conservador</h1>
        <p className="text-gray-600">Se necesitan al menos 2 observaciones para generar la gráfica.</p>
      </div>
    );
  }

  // Calcular regresión lineal (Y = a + b*X)
  const n = datos.length;
  const sumX = datos.reduce((sum, d) => sum + d.vr, 0);
  const sumY = datos.reduce((sum, d) => sum + d.vc, 0);
  const sumXY = datos.reduce((sum, d) => sum + d.vr * d.vc, 0);
  const sumX2 = datos.reduce((sum, d) => sum + d.vr * d.vr, 0);

  const b = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const a = (sumY - b * sumX) / n;

  // Calcular R² (coeficiente de determinación)
  const yMean = sumY / n;
  const ssTotal = datos.reduce((sum, d) => sum + Math.pow(d.vc - yMean, 2), 0);
  const ssRes = datos.reduce((sum, d) => sum + Math.pow(d.vc - (a + b * d.vr), 2), 0);
  const r2 = 1 - ssRes / ssTotal;

  // Generar línea de regresión (2 puntos para la recta)
  const xMin = Math.min(...datos.map((d) => d.vr));
  const xMax = Math.max(...datos.map((d) => d.vr));
  const lineaRegresion = [
    { vr: xMin, vc: a + b * xMin, tipo: "línea" },
    { vr: xMax, vc: a + b * xMax, tipo: "línea" },
  ];

  // Generar línea perfecta (VC = VR)
  const lineaPerfecta = [
    { vr: xMin, vc: xMin, tipo: "perfecta" },
    { vr: xMax, vc: xMax, tipo: "perfecta" },
  ];

  // Combinar datos y línea para la gráfica
  const datosGrafica = [
    ...datos.map((d) => ({ ...d, tipo: "dato" })),
    ...lineaRegresion,
  ];

  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-2xl font-semibold mb-4">Defecto Conservador</h1>

      {/* Información de la regresión */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-4 w-full max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
            <span className="font-semibold text-blue-900">Intersección (a):</span>
            <p className="text-lg font-bold text-blue-600">{a.toFixed(4)}</p>
          </div>
          <div className="bg-green-50 p-3 rounded border-l-4 border-green-500">
            <span className="font-semibold text-green-900">Pendiente (b):</span>
            <p className="text-lg font-bold text-green-600">{b.toFixed(4)}</p>
          </div>
          <div className="bg-purple-50 p-3 rounded border-l-4 border-purple-500">
            <span className="font-semibold text-purple-900">R²:</span>
            <p className="text-lg font-bold text-purple-600">{r2.toFixed(4)}</p>
          </div>
        </div>
        <div className="mt-3 p-3 bg-gray-50 rounded text-center">
          <p className="text-sm font-semibold text-gray-700">
            VC = {a.toFixed(4)} + {b.toFixed(4)} × VR
          </p>
        </div>
      </div>

      {/* Gráfica */}
      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }} data={datos}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="vr" 
            type="number" 
            name="VR"
            label={{ value: "VR (Eje X)", position: "insideBottomRight", offset: -10 }}
          />
          <YAxis 
            dataKey="vc" 
            type="number" 
            name="VC"
            label={{ value: "VC (Eje Y)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} />
          <Legend />
          
          {/* Puntos de datos */}
          <Scatter name="Datos" data={datos} fill="#3b82f6" />
          
          {/* Línea de regresión */}
          <Scatter 
            name="Línea de Regresión" 
            data={lineaRegresion} 
            fill="none" 
            line={{ stroke: "#f59e0b", strokeWidth: 2 }}
            shape="line"
          />
          
          {/* Línea perfecta (VC = VR) */}
          <Scatter 
            name="VC = VR (Perfecta)" 
            data={lineaPerfecta} 
            fill="none" 
            line={{ stroke: "#10b981", strokeWidth: 2, strokeDasharray: "5 5" }}
            shape="line"
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

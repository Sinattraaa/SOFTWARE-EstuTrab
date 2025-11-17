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

export default function GrafDefectoAnclaje({ observaciones = [] }) {
  // Construir pares: x = S = |VR_i - VR_{i-1}|, y = eA% = (|VC - VR| / VR) * 100
  const datos = [];
  for (let i = 1; i < observaciones.length; i++) {
    const prev = observaciones[i - 1];
    const cur = observaciones[i];
    const vrPrev = parseFloat(prev.vr);
    const vrCur = parseFloat(cur.vr);
    const vcCur = parseFloat(cur.vc);
    if (isNaN(vrPrev) || isNaN(vrCur) || isNaN(vcCur)) continue;
    const s = Math.abs(vrCur - vrPrev);
    // evitar division por cero
    if (vrCur === 0) continue;
    const eap = (Math.abs(vcCur - vrCur) / Math.abs(vrCur)) * 100;
    datos.push({ s, eap });
  }

  if (datos.length < 2) {
    return (
      <div className="flex flex-col items-center w-full">
        <h1 className="text-2xl font-semibold mb-4">Defecto Anclaje: S vs eA%</h1>
        <p className="text-gray-600">Se necesitan al menos 2 puntos (S,eA%) para mostrar la gráfica.</p>
      </div>
    );
  }

  // === Fórmulas de mínimos cuadrados ===
  // Modelo: y = a0 + a1*x
  const n = datos.length;
  const sumX = datos.reduce((sum, d) => sum + d.s, 0); // Σx
  const sumY = datos.reduce((sum, d) => sum + d.eap, 0); // Σy
  const sumXY = datos.reduce((sum, d) => sum + d.s * d.eap, 0); // Σxy
  const sumX2 = datos.reduce((sum, d) => sum + d.s * d.s, 0); // Σx²

  // Pendiente a1 (ya estaba correcto)
  const a1 = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  // Intercepto a0 según la fórmula de la imagen:
  // a0 = [ (ΣY)(ΣX²) - (ΣX)(ΣXY) ] / [ N(ΣX²) - (ΣX)² ]
  const a0 = ((sumY * sumX2) - (sumX * sumXY)) / (n * sumX2 - sumX * sumX);

  // R^2
  const yMean = sumY / n;
  const ssTotal = datos.reduce((sum, d) => sum + Math.pow(d.eap - yMean, 2), 0);
  const ssRes = datos.reduce((sum, d) => sum + Math.pow(d.eap - (a0 + a1 * d.s), 2), 0);
  const r2 = 1 - ssRes / ssTotal;

  const xMin = Math.min(...datos.map((d) => d.s));
  const xMax = Math.max(...datos.map((d) => d.s));
  const lineaRegresion = [
    { s: xMin, eap: a0 + a1 * xMin },
    { s: xMax, eap: a0 + a1 * xMax },
  ];

  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-2xl font-semibold mb-4">Defecto Anclaje: S vs eA%</h1>

      <div className="bg-white p-4 rounded-lg shadow-md mb-4 w-full max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
            <span className="font-semibold text-blue-900">Intercepto (a₀):</span>
            <p className="text-lg font-bold text-blue-600">{a0.toFixed(4)}</p>
          </div>
          <div className="bg-green-50 p-3 rounded border-l-4 border-green-500">
            <span className="font-semibold text-green-900">Pendiente (a₁):</span>
            <p className="text-lg font-bold text-green-600">{a1.toFixed(4)}</p>
          </div>
          <div className="bg-purple-50 p-3 rounded border-l-4 border-purple-500">
            <span className="font-semibold text-purple-900">R²:</span>
            <p className="text-lg font-bold text-purple-600">{r2.toFixed(4)}</p>
          </div>
        </div>
        <div className="mt-3 p-3 bg-gray-50 rounded text-center">
          <p className="text-sm font-semibold text-gray-700">
            eA% = a₀ + a₁·S
          </p>
          <p className="text-xs text-gray-500 mt-2">
            <span className="block">a₀ = [ (ΣY)(ΣX²) - (ΣX)(ΣXY) ] / [ N(ΣX²) - (ΣX)² ]</span>
            <span className="block">a₁ = [ N(ΣXY) - (ΣX)(ΣY) ] / [ N(ΣX²) - (ΣX)² ]</span>
          </p>
          <p className="text-sm font-semibold text-blue-700 mt-2">
            eA% = {a0.toFixed(4)} + {a1.toFixed(4)} × S
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }} data={datos}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="s" type="number" name="S" >
            <Label value="S (|VR_i - VR_{i-1}|)" offset={-10} position="insideBottomRight" />
          </XAxis>
          <YAxis
            dataKey="eap"
            type="number"
            name="eA%"
            tickFormatter={(v) => v.toFixed(0)}
          >
            <Label value="eA (%)" angle={-90} position="insideLeft" />
          </YAxis>
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            formatter={(value, name) => {
              if (name === "eap") return [`${value.toFixed(2)}`, "eA (%)"];
              if (name === "s") return [value, "S"];
              return [value, name];
            }}
            labelFormatter={(label) => `S = ${label}`}
          />
          <Legend />

          <Scatter name="Datos" data={datos} fill="#3b82f6" />

          <Line
            type="monotone"
            dataKey="eap"
            data={lineaRegresion}
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            name="Línea de Regresión"
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

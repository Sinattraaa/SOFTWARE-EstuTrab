import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Label,
  ReferenceLine,
} from "recharts";

// Función de densidad de la Normal estándar
function normalPDF(x, mu = 0, sigma = 1) {
  return (
    (1 / (sigma * Math.sqrt(2 * Math.PI))) *
    Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2))
  );
}

// Función de error (erf) - Aproximación de Abramowitz y Stegun
function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  x = Math.abs(x);
  
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const p  =  0.3275911;
  
  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  
  return sign * y;
}

// Función de probabilidad acumulada (CDF)
function normalCDF(x) {
  return (1 + erf(x / Math.sqrt(2))) / 2;
}

export default function GrafDistribuccionNormal({ es = 0, eaArr = [], n = 1, sd = 1 }) {
  const [gp, setGp] = useState(5);
  
  // Usaremos la escala en Z (normal estándar) para evitar rangos enormes en X
  const mu = 0;
  const sigma = 1; // graficamos la normal estándar en el eje Z

  // Asegurar sd útil para el cálculo de Z
  const sdSafe = sd > 0 ? sd : 1;
  // Cálculo de Z Positivo (+GP - eS) y Z Negativo (-GP - eS)
  const zPositivo = (gp - es) / sdSafe;
  const zNegativo = (-gp - es) / sdSafe;

  // Probabilidades acumuladas (en la estándar)
  const probPositivo = normalCDF(zPositivo);
  const probNegativo = normalCDF(zNegativo);
  const areaBetween = Math.abs(probPositivo - probNegativo);

  // Datos para la gráfica (eje Z: -4 .. 4)
  const xMin = -4;
  const xMax = 4;
  const data = Array.from({ length: 400 }, (_, i) => {
    const x = xMin + (i / 399) * (xMax - xMin);
    let y = normalPDF(x, mu, sigma);
    if (!isFinite(y) || Number.isNaN(y)) y = 0;
    // Área sombreada entre zNegativo y zPositivo (valores en z)
    const minZ = Math.min(zNegativo, zPositivo);
    const maxZ = Math.max(zNegativo, zPositivo);
    const shadedArea = (x >= minZ && x <= maxZ) ? y : 0;
    return { x, y, shadedArea };
  });

  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-2xl font-semibold mb-6 text-center">Grafica de Distribución</h1>
      
      {/* Input para GP (Percentil) */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-3 w-full max-w-xl border-l-4 border-indigo-500">
        <label className="font-bold text-indigo-900 mb-2 block">GP (Percentil) en %:</label>
        <input
          type="number"
          value={gp}
          onChange={(e) => setGp(parseFloat(e.target.value) || 0)}
          className="w-full px-3 py-2 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-400"
          step="0.1"
        />
      </div>
      
      {/* Z Positivo */}
      <div className="bg-blue-50 p-4 rounded-lg shadow-md mb-3 w-full max-w-xl border-l-4 border-blue-500">
        <h3 className="font-bold text-blue-900 mb-2">Z Positivo (+GP)</h3>
        <div className="text-sm text-gray-700 mb-1">
          Z = (+{gp} - {es.toFixed(4)}) / {sdSafe.toFixed(4)}
        </div>
        <div className="text-xl font-bold text-blue-600 mb-1">
          Z = {zPositivo.toFixed(4)}
        </div>
        <div className="text-lg font-semibold text-green-700">
          P(Z ≤ {zPositivo.toFixed(4)}) = {probPositivo.toFixed(4)}
        </div>
      </div>
      
      {/* Z Negativo */}
      <div className="bg-purple-50 p-4 rounded-lg shadow-md mb-3 w-full max-w-xl border-l-4 border-purple-500">
        <h3 className="font-bold text-purple-900 mb-2">Z Negativo (-GP)</h3>
        <div className="text-sm text-gray-700 mb-1">
          Z = (-{gp} - {es.toFixed(4)}) / {sdSafe.toFixed(4)}
        </div>
        <div className="text-xl font-bold text-purple-600 mb-1">
          Z = {zNegativo.toFixed(4)}
        </div>
        <div className="text-lg font-semibold text-green-700">
          P(Z ≤ {zNegativo.toFixed(4)}) = {probNegativo.toFixed(4)}
        </div>
      </div>
      
      {/* Área entre Z negativo y Z positivo */}
      <div className="bg-amber-50 p-4 rounded-lg shadow-md mb-4 w-full max-w-xl border-l-4 border-amber-500 text-center">
        <h3 className="font-bold text-amber-900 mb-2">Área entre Z negativo y Z positivo</h3>
        <div className="text-2xl font-bold text-amber-700">
          Área = |P(Z+) - P(Z-)| = {areaBetween.toFixed(4)}
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
          <XAxis
            dataKey="x"
            type="number"
            domain={[xMin, xMax]}
            ticks={[-4, -2, 0, 2, 4]}
            tickFormatter={(v) => Number(v).toFixed(0)}
          >
            <Label value="X" offset={-10} position="insideBottom" />
          </XAxis>
          <YAxis domain={[0, 0.42]} tickCount={6} >
            <Label value="Densidad" angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} />
          </YAxis>
          <Tooltip formatter={(value, name) => [typeof value === 'number' ? Number(value).toFixed(6) : value, name]} />
          <ReferenceLine x={zNegativo} stroke="#d97706" strokeDasharray="5 5" label={{ value: `${zNegativo.toFixed(2)}`, position: 'bottom', fill: '#b45309', fontSize: 12, offset: 10 }} />
          <ReferenceLine x={zPositivo} stroke="#d97706" strokeDasharray="5 5" label={{ value: `${zPositivo.toFixed(2)}`, position: 'bottom', fill: '#b45309', fontSize: 12, offset: 10 }} />
          <Area
            type="monotone"
            dataKey="y"
            stroke="#2563eb"
            fillOpacity={0.12}
            fill="#2563eb"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="shadedArea"
            stroke="none"
            fill="#f59e0b"
            fillOpacity={0.7}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
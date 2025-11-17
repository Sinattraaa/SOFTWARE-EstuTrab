import React, { useState, useMemo } from "react";
import { Plus, Trash2, Award, TrendingUp } from "lucide-react";
import {
  AreaChart,
  Area,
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
  ReferenceLine,
} from "recharts";

// Tabla t de Student
const TABLA_T_STUDENT = {
  1: { 0.80: 3.078, 0.90: 6.314, 0.95: 12.706, 0.98: 31.821, 0.99: 63.657 },
  2: { 0.80: 1.886, 0.90: 2.920, 0.95: 4.303, 0.98: 6.965, 0.99: 9.925 },
  3: { 0.80: 1.638, 0.90: 2.353, 0.95: 3.182, 0.98: 4.541, 0.99: 5.841 },
  4: { 0.80: 1.533, 0.90: 2.132, 0.95: 2.776, 0.98: 3.747, 0.99: 4.604 },
  5: { 0.80: 1.476, 0.90: 2.015, 0.95: 2.571, 0.98: 3.365, 0.99: 4.032 },
  6: { 0.80: 1.440, 0.90: 1.943, 0.95: 2.447, 0.98: 3.143, 0.99: 3.707 },
  7: { 0.80: 1.415, 0.90: 1.895, 0.95: 2.365, 0.98: 2.998, 0.99: 3.499 },
  8: { 0.80: 1.397, 0.90: 1.860, 0.95: 2.306, 0.98: 2.896, 0.99: 3.355 },
  9: { 0.80: 1.383, 0.90: 1.833, 0.95: 2.262, 0.98: 2.821, 0.99: 3.250 },
  10: { 0.80: 1.372, 0.90: 1.812, 0.95: 2.228, 0.98: 2.764, 0.99: 3.169 },
  11: { 0.80: 1.363, 0.90: 1.796, 0.95: 2.201, 0.98: 2.718, 0.99: 3.106 },
  12: { 0.80: 1.356, 0.90: 1.782, 0.95: 2.179, 0.98: 2.681, 0.99: 3.055 },
  13: { 0.80: 1.350, 0.90: 1.771, 0.95: 2.160, 0.98: 2.650, 0.99: 3.012 },
  14: { 0.80: 1.345, 0.90: 1.761, 0.95: 2.145, 0.98: 2.624, 0.99: 2.977 },
};

// Función Gamma
function gammaFunction(z) {
  if (z === 0.5) return Math.sqrt(Math.PI);
  if (z === 1) return 1;
  if (z === 1.5) return Math.sqrt(Math.PI) / 2;
  if (z === 2) return 1;
  if (z === 2.5) return (3 * Math.sqrt(Math.PI)) / 4;
  
  if (z > 2) {
    return Math.sqrt(2 * Math.PI / z) * Math.pow(z / Math.E, z) * 
           (1 + 1/(12*z) + 1/(288*z*z));
  }
  
  return gammaFunction(z + 1) / z;
}

// PDF de t-Student
function tStudentPDF(x, gl) {
  const numerador = Math.pow(1 + (x * x) / gl, -(gl + 1) / 2);
  const gamma1 = gammaFunction((gl + 1) / 2);
  const gamma2 = gammaFunction(gl / 2);
  const denominador = Math.sqrt(gl * Math.PI) * (gamma2 / gamma1);
  return numerador / denominador;
}

// CDF de t-Student
function tStudentCDF(x, gl) {
  if (x < -10) return 0;
  if (x > 10) return 1;
  
  const pasos = 1000;
  const dx = (x - (-10)) / pasos;
  let suma = 0;
  
  for (let i = 0; i < pasos; i++) {
    const xi = -10 + i * dx;
    suma += tStudentPDF(xi, gl) * dx;
  }
  
  return suma;
}

// Obtener valor crítico t
function obtenerValorCriticoT(gl, nivelConfianza) {
  if (gl >= 15) return null;
  
  const tablaGL = TABLA_T_STUDENT[gl];
  if (!tablaGL) return null;
  
  const niveles = Object.keys(tablaGL).map(Number);
  const nivelMasCercano = niveles.reduce((prev, curr) => 
    Math.abs(curr - nivelConfianza) < Math.abs(prev - nivelConfianza) ? curr : prev
  );
  
  return tablaGL[nivelMasCercano];
}

// Función de error (erf)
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

// CDF Normal
function normalCDF(x) {
  return (1 + erf(x / Math.sqrt(2))) / 2;
}

// PDF Normal
function normalPDF(x, mu = 0, sigma = 1) {
  return (
    (1 / (sigma * Math.sqrt(2 * Math.PI))) *
    Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2))
  );
}

// Componente TablaValores
function TablaValores({ valoresVR, valoresVC, setValoresVC, onAgregarFila, onEliminarFila, onActualizarVR }) {
  const calcularEA = (vc, vr) => {
    const vcNum = parseFloat(vc) || 0;
    const vrNum = parseFloat(vr) || 0;
    return vcNum - vrNum;
  };

  const observaciones = valoresVR.map((vr, i) => ({
    vc: valoresVC[i] || 0,
    vr: vr
  }));

  const calcularErrorSistematico = () => {
    const sumaEA = observaciones.reduce((sum, obs) => sum + calcularEA(obs.vc, obs.vr), 0);
    return sumaEA / observaciones.length;
  };

  const errorSistematico = calcularErrorSistematico();

  const calcularDP = (ea) => Math.abs(ea - errorSistematico);

  const calcularPromedioDispersiones = () => {
    const sumaDP = observaciones.reduce((sum, obs) => {
      const ea = calcularEA(obs.vc, obs.vr);
      return sum + calcularDP(ea);
    }, 0);
    return sumaDP / observaciones.length;
  };

  const promedioDispersiones = calcularPromedioDispersiones();

  const actualizarVC = (index, valor) => {
    const nuevosVC = [...valoresVC];
    if (valor === '' || valor === '-' || valor === '.') {
      nuevosVC[index] = valor;
    } else {
      const numeroParseado = parseFloat(valor);
      nuevosVC[index] = isNaN(numeroParseado) ? 0 : numeroParseado;
    }
    setValoresVC(nuevosVC);
  };

  const actualizarVR = (index, valor) => {
    if (valor === '' || valor === '-' || valor === '.') {
      onActualizarVR(index, valor);
    } else {
      const numeroParseado = parseFloat(valor);
      onActualizarVR(index, isNaN(numeroParseado) ? 0 : numeroParseado);
    }
  };

  const totalVC = observaciones.reduce((sum, obs) => sum + (parseFloat(obs.vc) || 0), 0);
  const totalVR = observaciones.reduce((sum, obs) => sum + (parseFloat(obs.vr) || 0), 0);
  const totalS = observaciones.reduce((sum, obs, index) => {
    if (index > 0) {
      const vrActual = parseFloat(obs.vr) || 0;
      const vrAnterior = parseFloat(observaciones[index - 1].vr) || 0;
      return sum + Math.abs(vrActual - vrAnterior);
    }
    return sum;
  }, 0);
  const totalEA = observaciones.reduce((sum, obs) => sum + calcularEA(obs.vc, obs.vr), 0);
  const totalEAPorcentaje = observaciones.reduce((sum, obs) => {
    const ea = calcularEA(obs.vc, obs.vr);
    const vrNum = parseFloat(obs.vr) || 0;
    return sum + (vrNum !== 0 ? Math.round((Math.abs(ea) / vrNum) * 100) : 0);
  }, 0);
  const totalDP = observaciones.reduce((sum, obs) => {
    const ea = calcularEA(obs.vc, obs.vr);
    return sum + calcularDP(ea);
  }, 0);

  return (
    <div className="bg-gradient-to-br from-blue-100 via-blue-50 to-purple-100 p-6 rounded-lg">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          CÁLCULO DE ERRORES Y DISPERSIONES
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-red-50 p-6 rounded-lg shadow-lg border-2 border-red-200">
            <h3 className="font-bold text-red-900 mb-2">a) Errores absolutos</h3>
            <p className="text-lg italic">e<sub>A</sub> = VC − VR</p>
          </div>

          <div className="bg-green-50 p-6 rounded-lg shadow-lg border-2 border-green-200">
            <h3 className="font-bold text-green-900 mb-2">b) Error sistemático</h3>
            <p className="text-lg italic">e<sub>S</sub> = Σe<sub>A</sub> / n</p>
            <p className="text-2xl font-bold text-green-700 mt-2">
              e<sub>S</sub> = {errorSistematico.toFixed(2)}
            </p>
          </div>

          <div className="bg-purple-50 p-6 rounded-lg shadow-lg border-2 border-purple-200">
            <h3 className="font-bold text-purple-900 mb-2">d) Desviación Estándar (SD)</h3>
            <p className="text-lg italic mb-2">
              {observaciones.length < 15 
                ? "SD = √[Σ(eᵢ - ē)² / (n-1)]"
                : "SD = √[(Σe²ₐ - (Σeₐ)²/n) / (n-1)]"
              }
            </p>
            <p className="text-xs text-gray-600 mb-2">
              {observaciones.length < 15 
                ? "(Fórmula t-Student para n < 15)"
                : "(Fórmula Normal para n ≥ 15)"
              }
            </p>
            <p className="text-2xl font-bold text-purple-700 mt-2">
              SD = {(() => {
                const n = observaciones.length;
                const sumaEA = observaciones.reduce((sum, obs) => sum + calcularEA(obs.vc, obs.vr), 0);
                const promedioEA = sumaEA / n;
                
                let sd;
                if (n < 15) {
                  // Fórmula t-Student: SD = √[Σ(eᵢ - ē)² / (n-1)]
                  const sumaCuadrados = observaciones.reduce((sum, obs) => {
                    const ea = calcularEA(obs.vc, obs.vr);
                    return sum + Math.pow(ea - promedioEA, 2);
                  }, 0);
                  sd = n > 1 ? Math.sqrt(sumaCuadrados / (n - 1)) : 0;
                } else {
                  // Fórmula Normal: SD = √[(Σe²ₐ - (Σeₐ)²/n) / (n-1)]
                  const sumaEA2 = observaciones.reduce((sum, obs) => {
                    const ea = calcularEA(obs.vc, obs.vr);
                    return sum + ea * ea;
                  }, 0);
                  sd = n > 1 ? Math.sqrt((sumaEA2 - (sumaEA * sumaEA) / n) / (n - 1)) : 0;
                }
                
                return sd.toFixed(4);
              })()}
            </p>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg shadow-lg border-2 border-blue-200 mb-4">
          <h3 className="font-bold text-blue-900 mb-2">c) Dispersiones de las calificaciones</h3>
          <p className="text-lg italic">DP = |e<sub>A</sub> - e<sub>S</sub>|</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                  <th className="p-2 border border-gray-300 font-bold text-sm w-16">OBS.</th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-blue-400 w-20">
                    VC<br/><span className="text-xs">(Editable)</span>
                  </th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-red-400 w-20">
                    VR<br/><span className="text-xs">(Compartido)</span>
                  </th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-orange-400 w-16">S</th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-cyan-400 w-16">e<sub>A</sub></th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-yellow-400 w-16">eA%</th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-green-400 w-16">e<sub>S</sub></th>
                  <th className="p-2 border border-gray-300 font-bold text-sm bg-purple-400 w-16">DP</th>
                  <th className="p-2 border border-gray-300 font-bold text-sm w-20">Acción</th>
                </tr>
              </thead>
              <tbody>
                {observaciones.map((obs, index) => {
                  const ea = calcularEA(obs.vc, obs.vr);
                  const dp = calcularDP(ea);
                  const vrActual = parseFloat(obs.vr) || 0;
                  const vrAnterior = index > 0 ? (parseFloat(observaciones[index - 1].vr) || 0) : 0;
                  const s = index > 0 ? Math.abs(vrActual - vrAnterior) : '-';
                  const vrNum = parseFloat(obs.vr) || 0;
                  const eaPorcentaje = vrNum !== 0 ? Math.round((Math.abs(ea) / vrNum) * 100) : 0;
                  
                  return (
                    <tr key={index} className="hover:bg-blue-50 transition-colors">
                      <td className="p-1 border border-gray-300 text-center font-semibold bg-gray-100 text-sm">
                        {index + 1}
                      </td>
                      <td className="p-1 border border-gray-300 bg-blue-50">
                        <input
                          type="text"
                          value={obs.vc}
                          onChange={(e) => actualizarVC(index, e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-400 text-sm text-center"
                        />
                      </td>
                      <td className="p-1 border border-gray-300 bg-red-50">
                        <input
                          type="text"
                          value={obs.vr}
                          onChange={(e) => actualizarVR(index, e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-red-400 text-sm text-center"
                        />
                      </td>
                      <td className="p-1 border border-gray-300 text-center bg-orange-50 font-semibold text-sm">
                        {s}
                      </td>
                      <td className="p-1 border border-gray-300 text-center bg-cyan-50 font-semibold text-sm">
                        {ea}
                      </td>
                      <td className="p-1 border border-gray-300 text-center bg-yellow-50 font-semibold text-sm">
                        {eaPorcentaje}%
                      </td>
                      <td className="p-1 border border-gray-300 text-center bg-green-50 font-semibold text-sm">
                        {errorSistematico.toFixed(2)}
                      </td>
                      <td className="p-1 border border-gray-300 text-center bg-purple-50 font-semibold text-sm">
                        {dp.toFixed(2)}
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <button
                          onClick={() => onEliminarFila(index)}
                          className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-xs"
                          disabled={observaciones.length === 1}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-gradient-to-r from-yellow-100 to-yellow-200 font-bold">
                  <td className="p-2 border border-gray-300 text-center text-sm">Total</td>
                  <td className="p-2 border border-gray-300 text-center bg-blue-100 text-sm">{totalVC}</td>
                  <td className="p-2 border border-gray-300 text-center bg-red-100 text-sm">{totalVR}</td>
                  <td className="p-2 border border-gray-300 text-center bg-orange-100 text-sm">{totalS}</td>
                  <td className="p-2 border border-gray-300 text-center bg-cyan-100 text-sm">{totalEA}</td>
                  <td className="p-2 border border-gray-300 text-center bg-yellow-100 text-sm">{totalEAPorcentaje}%</td>
                  <td className="p-2 border border-gray-300 text-center bg-green-100 text-sm">-</td>
                  <td className="p-2 border border-gray-300 text-center bg-purple-100 text-sm">{totalDP.toFixed(2)}</td>
                  <td className="p-2 border border-gray-300"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={onAgregarFila}
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold shadow-lg"
          >
            ➕ Agregar Observación
          </button>
        </div>
      </div>
    </div>
  );
}

// Componente GrafDistribuccionNormal con t-Student
function GrafDistribuccionNormal({ es = 0, eaArr = [], n = 1, sd = 1, gp = 5, setGp, nivelConfianza = 0.95, setNivelConfianza }) {
  const gl = n - 1;
  const usarTStudent = n < 15;
  
  const mu = 0;
  const sigma = 1;
  const sdSafe = sd > 0 ? sd : 1;
  
  let zPositivo, zNegativo, probPositivo, probNegativo, areaBetween;
  let tCritico = null;
  
  if (usarTStudent) {
    tCritico = obtenerValorCriticoT(gl, nivelConfianza);
    if (tCritico) {
      zPositivo = tCritico;
      zNegativo = -tCritico;
      probPositivo = tStudentCDF(zPositivo, gl);
      probNegativo = tStudentCDF(zNegativo, gl);
      areaBetween = Math.abs(probPositivo - probNegativo);
    } else {
      zPositivo = (gp - es) / sdSafe;
      zNegativo = (-gp - es) / sdSafe;
      probPositivo = normalCDF(zPositivo);
      probNegativo = normalCDF(zNegativo);
      areaBetween = Math.abs(probPositivo - probNegativo);
    }
  } else {
    zPositivo = (gp - es) / sdSafe;
    zNegativo = (-gp - es) / sdSafe;
    probPositivo = normalCDF(zPositivo);
    probNegativo = normalCDF(zNegativo);
    areaBetween = Math.abs(probPositivo - probNegativo);
  }

  const xMin = -4;
  const xMax = 4;
  const data = Array.from({ length: 400 }, (_, i) => {
    const x = xMin + (i / 399) * (xMax - xMin);
    let y;
    
    if (usarTStudent && tCritico) {
      y = tStudentPDF(x, gl);
    } else {
      y = normalPDF(x, mu, sigma);
    }
    
    if (!isFinite(y) || Number.isNaN(y)) y = 0;
    const minZ = Math.min(zNegativo, zPositivo);
    const maxZ = Math.max(zNegativo, zPositivo);
    const shadedArea = (x >= minZ && x <= maxZ) ? y : 0;
    return { x, y, shadedArea };
  });

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold mb-4 text-center">
        {usarTStudent ? `Distribución t-Student (gl = ${gl})` : 'Distribución Normal'}
      </h2>
      
      {usarTStudent && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 rounded mb-4">
          <p className="text-sm text-yellow-800">
            <strong>Nota:</strong> Con n = {n} observaciones (menos de 15), se usa la distribución t-Student.
          </p>
        </div>
      )}
      
      {usarTStudent && (
        <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500 mb-4">
          <label className="font-bold text-purple-900 mb-2 block">Nivel de Confianza:</label>
          <select
            value={nivelConfianza}
            onChange={(e) => setNivelConfianza(parseFloat(e.target.value))}
            className="w-full px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-400 text-lg font-semibold"
          >
            <option value="0.80">80%</option>
            <option value="0.90">90%</option>
            <option value="0.95">95%</option>
            <option value="0.98">98%</option>
            <option value="0.99">99%</option>
          </select>
          {tCritico && (
            <p className="text-sm text-gray-700 mt-2">
              Valor t crítico: <strong>±{tCritico.toFixed(4)}</strong>
            </p>
          )}
        </div>
      )}
      
      <div className="bg-indigo-50 p-4 rounded-lg border-l-4 border-indigo-500 mb-4">
        <label className="font-bold text-indigo-900 mb-2 block">Grados de Precisión en %:</label>
        <input
          type="number"
          value={gp}
          onChange={(e) => {
            const valor = e.target.value;
            if (valor === '' || valor === '-' || valor === '.') {
              setGp(0);
            } else {
              setGp(parseFloat(valor) || 0);
            }
          }}
          className="w-full px-3 py-2 border-2 border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-400 text-lg font-semibold"
          step="0.1"
          min="0"
        />
        <p className="text-xs text-gray-600 mt-2 italic">
          {usarTStudent 
            ? `n = ${n} observaciones, gl = ${gl} - Usando t-Student`
            : `n = ${n} observaciones - Usando distribución Normal`
          }
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
          <h3 className="font-bold text-blue-900 mb-2">{usarTStudent ? 't Positivo (+GP)' : 'Z Positivo (+GP)'}</h3>
          <div className="text-sm text-gray-700">
            {usarTStudent 
              ? `t crítico de tabla = ${tCritico?.toFixed(4) || 'N/A'}` 
              : `Z = (+${gp} - ${es.toFixed(4)}) / ${sdSafe.toFixed(4)}`
            }
          </div>
          <div className="text-xl font-bold text-blue-600">
            {usarTStudent ? 't' : 'Z'} = {zPositivo.toFixed(4)}
          </div>
          <div className="text-lg font-semibold text-green-700">P({usarTStudent ? 't' : 'Z'}+) = {probPositivo.toFixed(4)}</div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
          <h3 className="font-bold text-purple-900 mb-2">{usarTStudent ? 't Negativo (-GP)' : 'Z Negativo (-GP)'}</h3>
          <div className="text-sm text-gray-700">
            {usarTStudent 
              ? `t crítico de tabla = -${tCritico?.toFixed(4) || 'N/A'}` 
              : `Z = (-${gp} - ${es.toFixed(4)}) / ${sdSafe.toFixed(4)}`
            }
          </div>
          <div className="text-xl font-bold text-purple-600">
            {usarTStudent ? 't' : 'Z'} = {zNegativo.toFixed(4)}
          </div>
          <div className="text-lg font-semibold text-green-700">P({usarTStudent ? 't' : 'Z'}-) = {probNegativo.toFixed(4)}</div>
        </div>
      </div>

      <div className="bg-amber-50 p-4 rounded-lg border-l-4 border-amber-500 text-center mb-4">
        <h3 className="font-bold text-amber-900 mb-2">Área entre {usarTStudent ? 't-' : 'Z-'} y {usarTStudent ? 't+' : 'Z+'}</h3>
        <div className="text-2xl font-bold text-amber-700">
          Área = {areaBetween.toFixed(4)} ({(areaBetween * 100).toFixed(2)}%)
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={data} margin={{ top: 30, right: 30, left: 0, bottom: 20 }}>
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
          <ReferenceLine 
            x={zNegativo} 
            stroke="#dc2626" 
            strokeWidth={3}
            strokeDasharray="8 4"
            label={{ 
              value: `${usarTStudent ? 't-' : 'Z-'}: ${zNegativo.toFixed(2)}`, 
              position: 'top', 
              fill: '#991b1b', 
              fontSize: 14,
              fontWeight: 'bold',
              offset: 10
            }} 
          />
          <ReferenceLine 
            x={zPositivo} 
            stroke="#dc2626" 
            strokeWidth={3}
            strokeDasharray="8 4"
            label={{ 
              value: `${usarTStudent ? 't+' : 'Z+'}: ${zPositivo.toFixed(2)}`, 
              position: 'top', 
              fill: '#991b1b', 
              fontSize: 14,
              fontWeight: 'bold',
              offset: 10
            }} 
          />
          <Area
            type="monotone"
            dataKey="y"
            stroke={usarTStudent ? "#dc2626" : "#2563eb"}
            strokeWidth={2}
            fillOpacity={0.15}
            fill={usarTStudent ? "#dc2626" : "#2563eb"}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="shadedArea"
            stroke="none"
            fill="#f59e0b"
            fillOpacity={0.8}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Componente GrafDefectoConservador
function GrafDefectoConservador({ observaciones = [] }) {
  const datos = observaciones
    .map((obs) => ({
      vr: parseFloat(obs.vr) || 0,
      vc: parseFloat(obs.vc) || 0,
    }))
    .filter((d) => !isNaN(d.vr) && !isNaN(d.vc));

  if (datos.length < 2) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">Defecto Conservador</h2>
        <p className="text-gray-600">Se necesitan al menos 2 observaciones</p>
      </div>
    );
  }

  const n = datos.length;
  const sumX = datos.reduce((sum, d) => sum + d.vr, 0);
  const sumY = datos.reduce((sum, d) => sum + d.vc, 0);
  const sumXY = datos.reduce((sum, d) => sum + d.vr * d.vc, 0);
  const sumX2 = datos.reduce((sum, d) => sum + d.vr * d.vr, 0);
  const b = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const a = (sumY - b * sumX) / n;

  const yMean = sumY / n;
  const ssTotal = datos.reduce((sum, d) => sum + Math.pow(d.vc - yMean, 2), 0);
  const ssRes = datos.reduce((sum, d) => sum + Math.pow(d.vc - (a + b * d.vr), 2), 0);
  const r2 = 1 - ssRes / ssTotal;

  const xMin = Math.min(...datos.map((d) => d.vr));
  const xMax = Math.max(...datos.map((d) => d.vr));
  const lineaRegresion = [
    { vr: xMin, vc: a + b * xMin },
    { vr: xMax, vc: a + b * xMax },
  ];

  const lineaPerfecta = [
    { vr: xMin, vc: xMin },
    { vr: xMax, vc: xMax },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold mb-4">Defecto Conservador</h2>
      
      <div className="grid grid-cols-3 gap-4 mb-4">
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
      
      <div className="p-3 bg-gray-50 rounded text-center mb-4">
        <p className="text-sm font-semibold text-gray-700">
          VC = {a.toFixed(4)} + {b.toFixed(4)} × VR
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="vr" 
            type="number" 
            name="VR"
            label={{ value: "VR (Valor Real)", position: "insideBottomRight", offset: -10 }}
          />
          <YAxis 
            dataKey="vc" 
            type="number" 
            name="VC"
            label={{ value: "VC (Valor Calificado)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} />
          <Legend />
          
          <Scatter name="Datos" data={datos} fill="#3b82f6" />
          
          <Scatter 
            name="Línea de Regresión" 
            data={lineaRegresion} 
            fill="none" 
            line={{ stroke: "#f59e0b", strokeWidth: 2 }}
            shape="line"
          />
          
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

// Componente GrafDefectoAnclaje
function GrafDefectoAnclaje({ observaciones = [] }) {
  const datos = [];
  for (let i = 1; i < observaciones.length; i++) {
    const prev = observaciones[i - 1];
    const cur = observaciones[i];
    const vrPrev = parseFloat(prev.vr);
    const vrCur = parseFloat(cur.vr);
    const vcCur = parseFloat(cur.vc);
    if (isNaN(vrPrev) || isNaN(vrCur) || isNaN(vcCur) || vrCur === 0) continue;
    const s = Math.abs(vrCur - vrPrev);
    const eap = (Math.abs(vcCur - vrCur) / Math.abs(vrCur)) * 100;
    datos.push({ s, eap });
  }

  if (datos.length < 2) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">Defecto Anclaje: S vs eA%</h2>
        <p className="text-gray-600">Se necesitan al menos 2 puntos</p>
      </div>
    );
  }

  const n = datos.length;
  const sumX = datos.reduce((sum, d) => sum + d.s, 0);
  const sumY = datos.reduce((sum, d) => sum + d.eap, 0);
  const sumXY = datos.reduce((sum, d) => sum + d.s * d.eap, 0);
  const sumX2 = datos.reduce((sum, d) => sum + d.s * d.s, 0);
  const a1 = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const a0 = ((sumY * sumX2) - (sumX * sumXY)) / (n * sumX2 - sumX * sumX);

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
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold mb-4">Defecto Anclaje: S vs eA%</h2>
      
      <div className="grid grid-cols-3 gap-4 mb-4">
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
      
      <div className="p-3 bg-gray-50 rounded text-center mb-4">
        <p className="text-sm font-semibold text-gray-700">
          eA% = {a0.toFixed(4)} + {a1.toFixed(4)} × S
        </p>
        <p className="text-xs text-gray-500 mt-2">
          <span className="block">a₀ = [ (ΣY)(ΣX²) - (ΣX)(ΣXY) ] / [ N(ΣX²) - (ΣX)² ]</span>
          <span className="block">a₁ = [ N(ΣXY) - (ΣX)(ΣY) ] / [ N(ΣX²) - (ΣX)² ]</span>
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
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

// Componente Principal
export default function App() {
  const [valoresVR, setValoresVR] = useState([
    110, 150, 90, 100, 130, 120, 65, 105, 140, 115, 115, 125, 100, 65, 150
  ]);

  const [evaluadores, setEvaluadores] = useState([
    {
      id: 1,
      nombre: "Evaluador 1",
      valoresVC: [110, 140, 110, 100, 120, 140, 70, 100, 160, 125, 110, 125, 100, 55, 160]
    }
  ]);

  const [evaluadorSeleccionado, setEvaluadorSeleccionado] = useState(1);
  const [gp, setGp] = useState(5);
  const [nivelConfianza, setNivelConfianza] = useState(0.95);

  const metricas = useMemo(() => {
    return evaluadores.map(evaluador => {
      const n = Math.min(evaluador.valoresVC.length, valoresVR.length);
      const eaArr = evaluador.valoresVC.slice(0, n).map((vc, i) => 
        (parseFloat(vc) || 0) - (parseFloat(valoresVR[i]) || 0)
      );
      const es = eaArr.reduce((sum, ea) => sum + ea, 0) / n;
      
      let sd;
      if (n < 15) {
        // Fórmula t-Student: SD = √[Σ(eᵢ - ē)² / (n-1)]
        const sumaCuadrados = eaArr.reduce((sum, ea) => sum + Math.pow(ea - es, 2), 0);
        sd = n > 1 ? Math.sqrt(sumaCuadrados / (n - 1)) : 0;
      } else {
        // Fórmula Normal: SD = √[(Σe²ₐ - (Σeₐ)²/n) / (n-1)]
        const sumEA2 = eaArr.reduce((sum, ea) => sum + ea * ea, 0);
        const sumEA = eaArr.reduce((sum, ea) => sum + ea, 0);
        sd = n > 1 ? Math.sqrt((sumEA2 - (sumEA * sumEA) / n) / (n - 1)) : 0;
      }
      
      const gl = n - 1;
      const usarTStudent = n < 15;
      const sdSafe = sd > 0 ? sd : 1;
      
      let zPositivo, zNegativo, probPositivo, probNegativo, areaBetween;
      
      if (usarTStudent) {
        const tCritico = obtenerValorCriticoT(gl, nivelConfianza);
        if (tCritico) {
          zPositivo = tCritico;
          zNegativo = -tCritico;
          probPositivo = tStudentCDF(zPositivo, gl);
          probNegativo = tStudentCDF(zNegativo, gl);
          areaBetween = Math.abs(probPositivo - probNegativo);
        } else {
          zPositivo = (gp - es) / sdSafe;
          zNegativo = (-gp - es) / sdSafe;
          probPositivo = normalCDF(zPositivo);
          probNegativo = normalCDF(zNegativo);
          areaBetween = Math.abs(probPositivo - probNegativo);
        }
      } else {
        zPositivo = (gp - es) / sdSafe;
        zNegativo = (-gp - es) / sdSafe;
        probPositivo = normalCDF(zPositivo);
        probNegativo = normalCDF(zNegativo);
        areaBetween = Math.abs(probPositivo - probNegativo);
      }
      
      return {
        id: evaluador.id,
        nombre: evaluador.nombre,
        n,
        es,
        sd,
        eaArr,
        areaBetween,
        areaPercentage: (areaBetween * 100).toFixed(2)
      };
    });
  }, [evaluadores, valoresVR, gp, nivelConfianza]);

  const mejorEvaluador = useMemo(() => {
    if (metricas.length === 0) return null;
    return metricas.reduce((mejor, actual) => 
      actual.areaBetween > mejor.areaBetween ? actual : mejor
    );
  }, [metricas]);

  const agregarEvaluador = () => {
    const nuevoId = Math.max(...evaluadores.map(e => e.id)) + 1;
    const valoresVCIniciales = valoresVR.map(() => 0);
    setEvaluadores([
      ...evaluadores,
      {
        id: nuevoId,
        nombre: `Evaluador ${nuevoId}`,
        valoresVC: valoresVCIniciales
      }
    ]);
    setEvaluadorSeleccionado(nuevoId);
  };

  const eliminarEvaluador = (id) => {
    if (evaluadores.length > 1) {
      const nuevosEvaluadores = evaluadores.filter(e => e.id !== id);
      setEvaluadores(nuevosEvaluadores);
      if (evaluadorSeleccionado === id) {
        setEvaluadorSeleccionado(nuevosEvaluadores[0].id);
      }
    }
  };

  const actualizarValoresVC = (id, nuevosValoresVC) => {
    setEvaluadores(evaluadores.map(e => 
      e.id === id ? { ...e, valoresVC: nuevosValoresVC } : e
    ));
  };

  const agregarFila = () => {
    setValoresVR([...valoresVR, 0]);
    setEvaluadores(evaluadores.map(e => ({
      ...e,
      valoresVC: [...e.valoresVC, 0]
    })));
  };

  const eliminarFila = (index) => {
    if (valoresVR.length > 1) {
      setValoresVR(valoresVR.filter((_, i) => i !== index));
      setEvaluadores(evaluadores.map(e => ({
        ...e,
        valoresVC: e.valoresVC.filter((_, i) => i !== index)
      })));
    }
  };

  const actualizarVR = (index, nuevoValor) => {
    const nuevosVR = [...valoresVR];
    nuevosVR[index] = nuevoValor;
    setValoresVR(nuevosVR);
  };

  const actualizarNombre = (id, nuevoNombre) => {
    setEvaluadores(evaluadores.map(e => 
      e.id === id ? { ...e, nombre: nuevoNombre } : e
    ));
  };

  const evaluadorActual = evaluadores.find(e => e.id === evaluadorSeleccionado);
  const metricasActual = metricas.find(m => m.id === evaluadorSeleccionado);
  
  const observacionesActuales = evaluadorActual 
    ? valoresVR.map((vr, i) => ({
        vc: evaluadorActual.valoresVC[i] || 0,
        vr: vr
      }))
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-6 text-gray-800">
          Sistema de Evaluación Múltiple
        </h1>

        <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Award className="text-yellow-500" size={32} />
            <h2 className="text-2xl font-bold text-gray-800">Ranking de Evaluadores</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {metricas
              .sort((a, b) => b.areaBetween - a.areaBetween)
              .map((metrica, index) => {
                const esMejor = mejorEvaluador && metrica.id === mejorEvaluador.id;
                return (
                  <div
                    key={metrica.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      esMejor
                        ? "bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-400 shadow-lg"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        {esMejor && <Award className="text-yellow-500" size={20} />}
                        {metrica.nombre}
                      </h3>
                      <span className={`text-2xl font-bold ${
                        index === 0 ? "text-yellow-600" :
                        index === 1 ? "text-gray-400" :
                        index === 2 ? "text-orange-400" : "text-gray-600"
                      }`}>
                        #{index + 1}
                      </span>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="bg-green-100 p-2 rounded border-l-4 border-green-500">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700 font-semibold">Área (% dentro GP):</span>
                          <span className="font-bold text-green-700 text-lg">{metrica.areaPercentage}%</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Error Sistemático (ES):</span>
                        <span className="font-semibold">{metrica.es.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Desviación Estándar (SD):</span>
                        <span className="font-semibold text-blue-600">{metrica.sd.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Observaciones:</span>
                        <span className="font-semibold">{metrica.n}</span>
                      </div>
                    </div>
                    
                    {esMejor && (
                      <div className="mt-3 pt-3 border-t border-yellow-300">
                        <div className="flex items-center gap-2 text-yellow-700 font-semibold">
                          <TrendingUp size={16} />
                          <span className="text-xs">Mejor Evaluador - Mayor % en Rango</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
            <p className="text-sm text-gray-700">
              <strong>Criterio de evaluación:</strong> El mejor evaluador es aquel con la <strong>MAYOR área</strong> entre los límites críticos, 
              lo que indica que un <strong>mayor porcentaje</strong> de sus calificaciones caen dentro del rango aceptable. 
              <br/>
              Para n &lt; 15 se usa <strong>t-Student</strong>, para n ≥ 15 se usa <strong>distribución Normal</strong>.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <label className="font-semibold text-gray-700">Seleccionar Evaluador:</label>
            <select
              value={evaluadorSeleccionado}
              onChange={(e) => setEvaluadorSeleccionado(Number(e.target.value))}
              className="flex-1 min-w-[200px] px-4 py-2 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            >
              {evaluadores.map(evaluador => {
                const metrica = metricas.find(m => m.id === evaluador.id);
                return (
                  <option key={evaluador.id} value={evaluador.id}>
                    {evaluador.nombre}
                    {mejorEvaluador && evaluador.id === mejorEvaluador.id ? " ⭐ (Mejor)" : ""}
                    {metrica ? ` - ${metrica.areaPercentage}%` : ""}
                  </option>
                );
              })}
            </select>
            
            <button
              onClick={agregarEvaluador}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2 font-semibold"
            >
              <Plus size={20} />
              Agregar Evaluador
            </button>
            
            {evaluadores.length > 1 && (
              <button
                onClick={() => eliminarEvaluador(evaluadorSeleccionado)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2 font-semibold"
              >
                <Trash2 size={20} />
                Eliminar Actual
              </button>
            )}
          </div>
        </div>

        {evaluadorActual && metricasActual && (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
                <input
                  type="text"
                  value={evaluadorActual.nombre}
                  onChange={(e) => actualizarNombre(evaluadorActual.id, e.target.value)}
                  className="text-2xl font-bold text-blue-900 bg-transparent border-b-2 border-blue-300 focus:border-blue-500 outline-none px-2 w-full"
                  placeholder="Nombre del Evaluador"
                />
                {mejorEvaluador && evaluadorActual.id === mejorEvaluador.id && (
                  <div className="mt-2 flex items-center gap-2 text-yellow-600">
                    <Award size={20} />
                    <span className="font-semibold">Mejor Evaluador - {metricasActual.areaPercentage}% dentro del rango</span>
                  </div>
                )}
              </div>
              
              <TablaValores
                valoresVR={valoresVR}
                valoresVC={evaluadorActual.valoresVC}
                setValoresVC={(nuevosVC) => actualizarValoresVC(evaluadorActual.id, nuevosVC)}
                onAgregarFila={agregarFila}
                onEliminarFila={eliminarFila}
                onActualizarVR={actualizarVR}
              />
              
              <div className="mt-6">
                <GrafDefectoAnclaje observaciones={observacionesActuales} />
              </div>
            </div>
            
            <div className="flex-1 flex flex-col gap-8">
              <GrafDistribuccionNormal
                es={metricasActual.es}
                eaArr={metricasActual.eaArr}
                n={metricasActual.n}
                sd={metricasActual.sd}
                gp={gp}
                setGp={setGp}
                nivelConfianza={nivelConfianza}
                setNivelConfianza={setNivelConfianza}
              />
              <GrafDefectoConservador observaciones={observacionesActuales} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
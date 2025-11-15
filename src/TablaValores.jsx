import React, { useState } from "react";

export default function TablaValores({ observaciones, setObservaciones, mostrarBotonAgregar = false }) {

  // Calcular errores absolutos
  const calcularEA = (vc, vr) => {
    const vcNum = parseFloat(vc) || 0;
    const vrNum = parseFloat(vr) || 0;
    return vcNum - vrNum;
  };

  // Calcular error sistemático
  const calcularErrorSistematico = () => {
    const sumaEA = observaciones.reduce((sum, obs) => sum + calcularEA(obs.vc, obs.vr), 0);
    return sumaEA / observaciones.length;
  };

  const errorSistematico = calcularErrorSistematico();

  // Calcular dispersiones
  const calcularDP = (ea) => Math.abs(ea - errorSistematico);

  // Calcular promedio de dispersiones
  const calcularPromedioDispersiones = () => {
    const sumaDP = observaciones.reduce((sum, obs) => {
      const ea = calcularEA(obs.vc, obs.vr);
      return sum + calcularDP(ea);
    }, 0);
    return sumaDP / observaciones.length;
  };

  const promedioDispersiones = calcularPromedioDispersiones();

  // Calcular totales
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

  // Actualizar valor
  const actualizarValor = (index, campo, valor) => {
    const nuevasObs = [...observaciones];
    if (valor === '' || valor === '-' || valor === '.') {
      nuevasObs[index][campo] = valor;
    } else {
      const numeroParseado = parseFloat(valor);
      nuevasObs[index][campo] = isNaN(numeroParseado) ? 0 : numeroParseado;
    }
    setObservaciones(nuevasObs);
  };

  // Agregar fila
  const agregarFila = () => {
    setObservaciones([...observaciones, { vc: 0, vr: 0 }]);
  };

  // Eliminar fila
  const eliminarFila = (index) => {
    if (observaciones.length > 1) {
      const nuevasObs = observaciones.filter((_, i) => i !== index);
      setObservaciones(nuevasObs);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          CÁLCULO DE ERRORES Y DISPERSIONES
        </h1>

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
            <h3 className="font-bold text-purple-900 mb-2">d) Promedio de dispersiones</h3>
            <p className="text-lg italic">promedio = ΣDP / n</p>
            <p className="text-2xl font-bold text-purple-700 mt-2">
              {promedioDispersiones.toFixed(3)}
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
                    VR<br/><span className="text-xs">(Editable)</span>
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
                  // Calcular S = ABS(VR(i) - VR(i-1))
                  const vrActual = parseFloat(obs.vr) || 0;
                  const vrAnterior = index > 0 ? (parseFloat(observaciones[index - 1].vr) || 0) : 0;
                  const s = index > 0 ? Math.abs(vrActual - vrAnterior) : '-';
                  // Calcular eA% = REDONDEAR(((ABS(eA)/VR)*100);0)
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
                          onChange={(e) => actualizarValor(index, 'vc', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-400 text-sm text-center"
                        />
                      </td>
                      <td className="p-1 border border-gray-300 bg-red-50">
                        <input
                          type="text"
                          value={obs.vr}
                          onChange={(e) => actualizarValor(index, 'vr', e.target.value)}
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
                          onClick={() => eliminarFila(index)}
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

        {mostrarBotonAgregar && (
          <div className="mt-4 text-center">
            <button
              onClick={agregarFila}
              className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold shadow-lg"
            >
              ➕ Agregar Observación
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
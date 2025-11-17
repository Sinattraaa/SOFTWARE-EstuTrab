// Tabla t de Student (valores críticos para diferentes grados de libertad y niveles de confianza)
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

// Función de densidad de probabilidad de t de Student
function tStudentPDF(x, gl) {
  const numerador = Math.pow(1 + (x * x) / gl, -(gl + 1) / 2);
  const gamma1 = gammaFunction((gl + 1) / 2);
  const gamma2 = gammaFunction(gl / 2);
  const denominador = Math.sqrt(gl * Math.PI) * (gamma2 / gamma1);
  return numerador / denominador;
}

// Aproximación de la función Gamma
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

// Aproximación de la CDF de t de Student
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

// Obtener el valor crítico t de la tabla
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

// Componente GrafDistribuccionNormal
function GrafDistribuccionNormal({ es = 0, eaArr = [], n = 1, sd = 1, gp = 5, setGp, nivelConfianza = 0.95, setNivelConfianza }) {
  const gl = n - 1;
  const usarTStudent = n < 15;
  
  const mu = 0;
  const sigma = 1;
  const sdSafe = sd > 0 ? sd : 1;
  
  let zPositivo, zNegativo, probPositivo, probNegativo, areaBetween;
  let tCritico = null;
  
  if (usarTStudent) {
    // Usar distribución t-Student
    tCritico = obtenerValorCriticoT(gl, nivelConfianza);
    if (tCritico) {
      zPositivo = tCritico;
      zNegativo = -tCritico;
      probPositivo = tStudentCDF(zPositivo, gl);
      probNegativo = tStudentCDF(zNegativo, gl);
      areaBetween = Math.abs(probPositivo - probNegativo);
    } else {
      // Fallback a normal si no hay datos en tabla
      zPositivo = (gp - es) / sdSafe;
      zNegativo = (-gp - es) / sdSafe;
      probPositivo = normalCDF(zPositivo);
      probNegativo = normalCDF(zNegativo);
      areaBetween = Math.abs(probPositivo - probNegativo);
    }
  } else {
    // Usar distribución normal
    zPositivo = (gp - es) / sdSafe;
    zNegativo = (-gp - es) / sdSafe;
    probPositivo = normalCDF(zPositivo);
    probNegativo = normalCDF(zNegativo);
    areaBetween = Math.abs(probPositivo - probNegativo);
  }
}
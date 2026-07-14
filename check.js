/* =========================================================================
   Autotest — Chatbot de Soporte con Base de Conocimiento
   Replica la misma lógica de retrieval del index.html (tokenización, stopwords,
   acentos, coincidencia por prefijo y confianza 0-100) y valida 5 consultas.
   Termina con exit 0 si todo pasa; exit 1 si algo falla.
   ========================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

/* ---------- Base de conocimiento (misma FAQ que index.html / faq.json) ---------- */
const FAQS = [
  { pregunta: '¿Cómo restablecer mi contraseña?', respuesta: '...', etiquetas: ['contraseña', 'acceso', 'login', 'restablecer', 'olvide'] },
  { pregunta: '¿Cuál es el horario de atención?', respuesta: '...', etiquetas: ['horario', 'atención', 'disponibilidad', 'horas'] },
  { pregunta: '¿Cómo hago un reembolso?', respuesta: '...', etiquetas: ['reembolso', 'devolución', 'dinero', 'pago', 'cancelar compra'] },
  { pregunta: '¿Dónde veo mis facturas?', respuesta: '...', etiquetas: ['factura', 'facturación', 'comprobante', 'pdf', 'descargar'] },
  { pregunta: '¿Cómo cambio mi plan de suscripción?', respuesta: '...', etiquetas: ['plan', 'suscripción', 'cambiar plan', 'upgrade', 'downgrade'] },
  { pregunta: '¿Cómo cancelo mi suscripción?', respuesta: '...', etiquetas: ['cancelar', 'suscripción', 'baja', 'dar de baja'] },
  { pregunta: '¿Qué métodos de pago aceptan?', respuesta: '...', etiquetas: ['pago', 'tarjeta', 'paypal', 'transferencia', 'métodos'] },
  { pregunta: '¿Cómo actualizo mis datos de facturación?', respuesta: '...', etiquetas: ['datos', 'facturación', 'dirección', 'datos fiscales', 'actualizar'] },
  { pregunta: '¿Cuánto tarda el envío?', respuesta: '...', etiquetas: ['envío', 'entrega', 'despacho', 'seguimiento', 'cuánto tarda'] },
  { pregunta: 'La aplicación no carga, ¿qué hago?', respuesta: '...', etiquetas: ['error', 'no carga', 'falla', 'problema', 'técnico', 'app'] },
  { pregunta: '¿Mis datos están seguros?', respuesta: '...', etiquetas: ['seguridad', 'datos', 'privacidad', 'cifrado', 'protección'] }
];

const UMBRAL = 50;
const STOP = { 'el': 1, 'la': 1, 'los': 1, 'las': 1, 'un': 1, 'una': 1, 'de': 1, 'del': 1, 'y': 1, 'o': 1, 'en': 1, 'a': 1, 'que': 1, 'es': 1, 'por': 1, 'para': 1, 'con': 1, 'se': 1, 'su': 1, 'mi': 1, 'me': 1, 'como': 1, 'cual': 1, 'donde': 1, 'cuanto': 1, 'cuando': 1, 'hago': 1, 'hacer': 1, 'quiero': 1, 'necesito': 1, 'puedo': 1, 'esta': 1, 'estan': 1, 'son': 1, 'al': 1, 'lo': 1, 'tu': 1, 'te': 1 };

function normalizar(t) {
  return String(t).toLowerCase()
    .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n')
    .replace(/[^\w\s]/g, ' ');
}
function tokenizar(t) {
  return normalizar(t).split(/\s+/).filter(function (w) { return w.length > 2 && !STOP[w]; });
}
function coincide(a, b) {
  if (a === b) return true;
  var min = Math.min(a.length, b.length);
  if (min >= 4 && a.slice(0, 5) === b.slice(0, 5)) return true;
  return false;
}
function buscar(mensaje) {
  var qt = tokenizar(mensaje);
  if (qt.length === 0) return { faq: null, confianza: 0 };
  var mejor = null, mejorMatches = 0;
  FAQS.forEach(function (faq) {
    var campo = tokenizar(faq.pregunta + ' ' + (faq.etiquetas || []).join(' '));
    var matches = 0;
    qt.forEach(function (q) { if (campo.some(function (c) { return coincide(q, c); })) matches++; });
    if (matches > mejorMatches) { mejorMatches = matches; mejor = faq; }
  });
  return { faq: mejor, confianza: Math.round(mejorMatches / qt.length * 100) };
}

/* ---------- Pruebas ---------- */
let fallos = 0;
function comprobar(cond, d) { console.log((cond ? '  [OK] ' : '  [FALLA] ') + d); if (!cond) fallos++; }

console.log('== Autotest: Chatbot de Soporte con Base de Conocimiento ==\n');

/* 1) Archivos */
console.log('1) Archivos del proyecto');
['index.html', 'faq.json', '.env.example', '.gitignore', 'README.md'].forEach(function (f) {
  comprobar(fs.existsSync(path.join(__dirname, f)), 'existe ' + f);
});

/* 2) Coherencia con faq.json */
console.log('\n2) Base de conocimiento');
const faqJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'faq.json'), 'utf-8'));
comprobar(Array.isArray(faqJson.faqs) && faqJson.faqs.length === FAQS.length,
  'faq.json y check.js tienen el mismo número de FAQs (' + FAQS.length + ')');

/* 3) Las 5 consultas de prueba */
console.log('\n3) Retrieval y confianza (5 consultas)');
const casos = [
  { q: 'restablecer contraseña', esperado: 100, cmp: '==', faq: '¿Cómo restablecer mi contraseña?' },
  { q: 'reembolso', esperado: 100, cmp: '==', faq: '¿Cómo hago un reembolso?' },
  { q: 'horario', esperado: 100, cmp: '==', faq: '¿Cuál es el horario de atención?' },
  { q: 'cuánto tarda el envío de mi pedido', esperado: 50, cmp: '>=', faq: '¿Cuánto tarda el envío?' },
  { q: 'color azul', esperado: 0, cmp: '==', faq: null }
];

casos.forEach(function (c) {
  const r = buscar(c.q);
  const okConf = c.cmp === '>=' ? (r.confianza >= c.esperado) : (r.confianza === c.esperado);
  const etiqueta = 'consulta "' + c.q + '" -> ' + r.confianza + '% (esperado ' + c.cmp + ' ' + c.esperado + '%)' +
    (r.faq ? ' | ' + r.faq.pregunta : ' | handoff');
  comprobar(okConf, etiqueta);
  if (c.faq === null) comprobar(r.confianza < UMBRAL, '  → confianza baja activa handoff (< ' + UMBRAL + '%)');
  else comprobar(r.faq && r.faq.pregunta === c.faq, '  → recupera la FAQ correcta');
});

/* ---------- Resultado ---------- */
console.log('\n===============================');
if (fallos === 0) {
  console.log('RESULTADO: TODO OK ✔  (0 fallos)');
  process.exit(0);
} else {
  console.log('RESULTADO: ' + fallos + ' fallo(s) ✘');
  process.exit(1);
}

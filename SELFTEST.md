# SELFTEST — Chatbot de Soporte con Base de Conocimiento

Autotest ejecutado con `node check.js` (sin navegador). Termina con **exit 0**.

## Qué se prueba
1. **Archivos**: `index.html`, `faq.json`, `.env.example`, `.gitignore`, `README.md`.
2. **Base de conocimiento**: `faq.json` y `check.js` tienen las mismas 11 FAQs.
3. **Retrieval y confianza** (misma lógica que `index.html`: tokenización, stopwords,
   acentos, coincidencia por prefijo y confianza 0-100) sobre 5 consultas.

## Resultados esperados vs. obtenidos

| Consulta | Esperado | Obtenido | FAQ recuperada |
|---|---|---|---|
| restablecer contraseña | 100% | **100%** | ¿Cómo restablecer mi contraseña? |
| reembolso | 100% | **100%** | ¿Cómo hago un reembolso? |
| horario | 100% | **100%** | ¿Cuál es el horario de atención? |
| cuánto tarda el envío de mi pedido | ≥ 50% | **67%** | ¿Cuánto tarda el envío? |
| color azul | 0% | **0%** | (sin match → handoff) |

## Salida real de check.js (última corrida)
```
3) Retrieval y confianza (5 consultas)
  [OK] consulta "restablecer contraseña" -> 100% (esperado == 100%) | ¿Cómo restablecer mi contraseña?
  [OK] consulta "reembolso" -> 100% (esperado == 100%) | ¿Cómo hago un reembolso?
  [OK] consulta "horario" -> 100% (esperado == 100%) | ¿Cuál es el horario de atención?
  [OK] consulta "cuánto tarda el envío de mi pedido" -> 67% (esperado >= 50%) | ¿Cuánto tarda el envío?
  [OK] consulta "color azul" -> 0% (esperado == 0%) | handoff
RESULTADO: TODO OK ✔  (0 fallos)
```

## No cubierto por el autotest
- Render visual e interacción (se valida con las capturas en `ui_shots/`).
- Modo real con LLM (opcional, requiere clave compatible con OpenAI).

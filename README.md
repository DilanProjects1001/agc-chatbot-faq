# Chatbot de Soporte con Base de Conocimiento

**Demo en vivo: https://agc-chatbot-faq.pages.dev**

![Captura de la app](ui_shots/iter_02.png)

Chatbot web de **preguntas frecuentes** con **búsqueda inteligente**: el cliente escribe
su duda y el asistente busca la mejor respuesta en la base de conocimiento (`faq.json`),
mostrando su **nivel de confianza**. Si no está seguro, **deriva automáticamente a un
agente humano** (formulario de contacto). Todo funciona en el navegador, sin conexión ni claves.

## Cómo abrirlo
1. Abre `index.html` con doble clic (o entra al demo en vivo de arriba).
2. Listo. **No necesita instalar nada, ni claves.**

## Características
- **Respuesta con confianza (0-100%)**: busca por coincidencia de palabras (tokeniza,
  ignora acentos y palabras vacías, tolera plurales/conjugaciones).
- **Handoff automático**: si la confianza es menor al 50%, avisa y abre el formulario
  para hablar con un humano.
- **Botones de preguntas rápidas**: envían la pregunta y disparan la búsqueda.
- **Base de conocimiento** editable en `faq.json` (11 preguntas frecuentes).

## Autotest
`node check.js` valida las 5 consultas de prueba y termina con `exit 0`. Ver `SELFTEST.md`.

## Modo real con LLM (opcional)
Puede usar un **LLM real** (API compatible con OpenAI) configurado en `.env.example`.
En producción, la base de conocimiento se conectaría a **Supabase/pgvector**.

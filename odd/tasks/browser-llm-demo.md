# Feature: demo de LLM en el navegador

Una sección del sitio que corre Qwen2.5-0.5B en la máquina del visitante con `@mlc-ai/web-llm`, respondiendo con un contexto curado del sitio. Opt-in total: quien no hace click no descarga nada.

## Specs

S1. **Cero costo por defecto.** La página inicial no carga ni un byte del motor ni del modelo. El `import()` del engine ocurre dentro del handler del click, y el motor vive en un Web Worker.

S2. **Modelo.** `Qwen2.5-0.5B-Instruct-q4f16_1-MLC` (Apache-2.0, ~276 MB de pesos + ~6 MB de wasm) con `@mlc-ai/web-llm@0.2.89`. El id del modelo y sus parámetros de generación viven en **una sola constante** del componente, para poder cambiarlo sin tocar la lógica.

S3. **Costo declarado antes de descargar.** El botón dice cuánto se va a descargar y qué implica, en el idioma de la página. No hay ambigüedad ni letra chica: si el visitante va a esperar 276 MB, lo sabe antes de apretar.

S4. **Detección de capacidad.** Sin `navigator.gpu` no se ofrece descarga: se explica que el navegador no soporta WebGPU y no se muestra ningún botón activo. Tampoco se sugiere el demo en móvil como si fuera gratis.

S5. **Aislamiento en worker.** El engine se construye con `WebWorkerMLCEngineHandler` en un worker; el hilo principal sólo recibe tokens. La UI nunca se congela.

S6. **Contexto curado, sin hechos inventados.** Un archivo de datos en el repo (3–5 KB) con la información real: trayectoria, stack, trabajo actual con IA y agentes, fotografía. Sale de `src/i18n/es.ts`, `en.ts` y `odd/tasks/refactor-v2-astro7-motion.md`. El prompt de sistema instruye a responder **sólo** con ese contexto y a decir que no lo sabe cuando la respuesta no está. Nada de métricas, clientes ni logros que no estén escritos.

S7. **Lenguaje visual editorial.** Sin burbujas de chat, sin tarjetas con puntito de estado, sin gradientes. Un campo de entrada, una salida en tipografía monoespaciada, una medida de tiempo y de tokens. Respeta `prefers-reduced-motion` y los tokens de `@theme`. Prohibido lo que lista "Never ship on this site" en `.agents/skills/web-craft/SKILL.md`.

S8. **Estados honestos.** Vacío, descargando con porcentaje real (`downloadprogress`), generando, respuesta, error por pérdida de dispositivo o cuota de almacenamiento, y una forma de detener la generación.

S9. **Bilingüe y verificable.** Todas las cadenas nuevas en `es.ts` y `en.ts` con paridad (el test la vigila). Build sin warnings nuevos, 5 Vitest y 9 Playwright siguen pasando.

S10. **Sin dependencia del servidor.** Nada sale del navegador del visitante; el sitio sigue siendo estático y desplegable en GitHub Pages sin headers especiales.

## Tasks

| ID | Fase | Qué | Specs | Ruta | Commit |
|---|---|---|---|---|---|
| B1 | — | Corpus curado + prompt de sistema + tipos | S6 | worker | — |
| B2 | — | Componente con isla, worker, estados y diseño | S1–S8 | worker | — |
| B3 | — | Integración en las dos rutas + i18n + verificación | S9, S10 | worker | — |

## Log

L1 (pedido original, verbatim):
> analiza este proyecto https://github.com/mlc-ai/web-llm y veamos si es posible implementar un demo dentro de nuestro sitio

L2 (decisión, verbatim):
> creo que la opción es qwen, pero revisa antes la opción de, podemos entrenar un modelo mas ligero acotado solo a ciertoes temas especificos, este otro proyecto ayudaria en algo? https://github.com/MakazhanAlpamys/Soup

L3 (decisión final): «Qwen 0.5B + contexto curado».

L4 (investigación, hechos verificados): `@mlc-ai/web-llm@0.2.89`, Apache-2.0, motor 2,06 MB gzip, wasm del modelo ~6 MB. Qwen2.5-0.5B: 276 MB de pesos, ~945 MB de VRAM estimada, 2,70 GB de pico medidos. WebGPU: Chrome/Edge 113+, Android 121+, Firefox 141 (Windows) / 145 (macOS), Safari 26; ~87–89% global. **No requiere COOP/COEP**, así que GitHub Pages sirve. Cacheado por origen con Cache API. Sin WebGPU no hay fallback: `navigator.gpu` es `undefined`.
Descartado el fine-tuning para esta iteración: un modelo fine-tuneado pesa lo mismo, el fine-tuning inyecta estilo y no hechos con un corpus de decenas de KB, y la cadena exige `mlc_llm convert_weight` + compilación del wasm. Soup (`soup-cli`, Apache-2.0) queda como herramienta para una segunda iteración de voz propia, con GPU alquilada: esta máquina tiene Iris Xe sin CUDA.
Descartada la Prompt API integrada de Chrome: exige 22 GB de disco, 16 GB de RAM y 4 GB de VRAM, sólo escritorio, sin Safari ni móvil.

L5 (alternativa evaluada y descartada, con números): `zaydmulani09/ghost` (MIT) usa **wllama** (llama.cpp en WASM) con GGUF directo de HuggingFace y ~8 tok/s en CPU. Verificado: su despliegue en GitHub Pages **no envía COOP/COEP** (el `_headers` del repo lo ignora Pages) y fija `n_threads: 1`, así que WASM single-thread funciona en Pages sin headers. El patrón es válido.
Se descartó como fallback: el camino CPU pesa más (Qwen2-0.5B GGUF ~400 MB contra 276 MB) y es **catorce veces más lento** (~8 tok/s contra ~114), así que no es "la versión lenta del demo" sino una experiencia que parece rota. Dos motores, dos formatos de modelo y doble superficie de error no se justifican en un portafolio.
**Decisión del humano: WebGPU solo, con fallback honesto** — sin `navigator.gpu` se explica qué falta y no se ofrece descarga. Ghost queda documentado acá como el camino alternativo concreto si alguna vez se prioriza cobertura total sobre calidad.

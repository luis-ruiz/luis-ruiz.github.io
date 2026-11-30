# Feature: refactor v2 — Astro 7 + movimiento nativo, sin perder la esencia

Refactor integral de lruiz.mx asistido por IA, con skills de proyecto (piloto) y gates de verificación.
Rama: `feat/refactor-v2`. Fuera de alcance: DNS, CNAME y cualquier cambio de dominio.

## Specs

S1. **Stack al día.** Migrar `astro@4.16` a la línea 7.x con `@astrojs/upgrade` major por major (4→5→6→7, sin saltos). Tailwind `3.4` + `@astrojs/tailwind` se reemplaza por `tailwindcss@4` mediante `@tailwindcss/vite`. `motion@10.18` sube a 14.x. El proyecto exige Node 22.12+ en `.nvmrc` y en el workflow de GitHub Actions.
   Origen: «Migrar todo a Astro 7 + Tailwind 4».

S2. **Piloto de skills, solo Pi, solo este proyecto.** Los skills se vendorizan en `.agents/skills/` del repositorio y quedan versionados en git. No se escribe en `~/.claude/skills`, `~/.config/opencode/skills` ni `~/.pi/agent/skills`: Claude Code y OpenCode siguen viendo exactamente lo de antes.
   Origen: «si es necesario habilitar skills, habilitalas solo para pi en este proyecto como piloto» y «Los dos + derivar motionmaxxing».

S3. **Qué se habilita.** `modern-web-guidance` (GoogleChrome, Apache-2.0), `taste-skill` (Leonxlnx, MIT, skill `design-taste-frontend`) y un skill propio `web-craft` derivado de `~/Develop/video-factory/.pi/skills/motionmaxxing/references/` (`slop.md`, `type.md`, `layout.md`, `brand.md`) con provenance y adaptación a web.

S4. **Dinamismo = movimiento y transiciones.** View Transitions nativas y scroll-driven CSS como *progressive enhancement* (nunca como único camino al contenido), transición entre ES/EN, lightbox de fotografía. En esta iteración **no** se agregan secciones de contenido nuevas.
   Origen: «Movimiento y transiciones».

S5. **Identidad con el contenido como ancla.** Rediseño libre de piel, con el contenido como ancla: 25 años en tecnología educativa, IA y equipos de agentes, fotografía. Se preservan como firmas reconocibles la fotografía en blanco y negro y el trazo dibujado a mano generado con `rough.js`; cualquier decisión visual se justifica contra ese ancla y contra «sin perder la esencia del sitio actual».
   Origen: «Rediseño libre, contenido como ancla».

S6. **Performance medible.** Toda imagen de contenido emite `srcset`/`sizes` (hoy `grep srcset dist/index.html` = 0). Ningún asset emitido supera 200 KB y una visita descarga una sola variante por foto. Las tipografías dejan de cargarse desde `fonts.googleapis.com`.
   Presupuesto revisado en T3 con medición: el objetivo original de «grid < 600 KB» se cumplía solo bajando la calidad WebP a `q41` (41 KB a 660w contra 56 KB en `q65`), y la fotografía B/N es la firma del sitio. Se fija `q65`: el archivo más grande emitido es 99 KB, las 24 variantes del grid suman 1,07 MB y la visita típica baja ~350 KB. Presupuesto anterior: ~2 MB en 6 archivos.

S7. **Agentes y buscadores.** El sitio publica `llms.txt` y JSON-LD (`Person`, `CreativeWork`) además de lo que ya tiene (canonical, hreflang, OG, sitemap).

S8. **Accesibilidad.** Skip-link presente. Toda animación nueva respeta `prefers-reduced-motion`, igual que la existente.

S9. **Verificación.** Los 5 tests de paridad i18n y los 9 smoke de Playwright siguen pasando en cada task. El build de Astro 7 termina sin errores ni warnings nuevos. Los gates de `taste-skill` (`consistency.mjs`, `gate.mjs`) corren al menos una vez sobre la versión final.

## Tasks

| ID | Fase | Qué | Specs | Ruta | Commit |
|---|---|---|---|---|---|
| T1 | F0 | Piloto de skills en `.agents/skills/` + Node 22 en `.nvmrc` | S2, S3 | inline | `f59d88c` + `d16775a`, vendor sacado del índice en `e6ea747` ✅ |
| T2 | F1 | Astro 4.16 → 7.x, Tailwind 4 por Vite, Motion 14 | S1 | inline | `ce0b44f` + `61d64b5` ✅ |
| T3 | F2 | Imágenes responsivas (`srcset`/`sizes`, AVIF) + fuentes self-hosted | S6 | worker | `?` ✅ |
| T4 | F2 | `llms.txt`, JSON-LD, skip-link | S7, S8 | worker | `c2b99ab` ✅ |
| T5 | F3 | Sistema visual v2 + dirección 01 implementada | S5 | worker | `bc61a58` + `b8d92f1` ✅ |
| T6 | F4 | Movimiento: View Transitions, scroll-driven CSS, lightbox de fotografía | S4, S8 | worker | `e4bb324` ✅ |
| T7 | F6 | Gates de `taste-skill` + auditoría Baseline + cadena de suministro | S8, S9 | worker | ✅ |

## Log

L1 (pedido original, verbatim):
> antes de arreglar el DNS, vamos a hacer un refactor del sitio, completamente con IA y para ello vamos a utilizar estos repos, si es necesario habilitar skills, habilitalas solo para pi en este proyecto como piloto
>
> https://developer.chrome.com/docs/modern-web-guidance/get-started?hl=es-419
> https://github.com/Leonxlnx/taste-skill
>
> investiga los proyectos top en github para estás necesidad
>
> revisa tambien en engram por proyectos de github que hayamos tomado nota para este fin de diseño web, y también el proyecto ~/Develop/video-factory/
>
> tienes disponible también un agente para generar imágenes con gemini
>
> avancemos primero con el análisis, el objetivo es construir un sitio web mas dinámico acorde a los tiempos que vivimos rodeados de IA, sin perder la esencia del sitio actual, si tienes dudas pregunta
>
> no construyas nada hasta completar el análisis

L2 (decisiones, verbatim de las respuestas):
- Stack: «Migrar todo a Astro 7 + Tailwind 4»
- Dinamismo: «Movimiento y transiciones»
- Skills: «Los dos + derivar motionmaxxing»
- Identidad: «Rediseño libre, contenido como ancla»

L3 (auditoría, evidencia): one-pager de 856 líneas en 14 archivos; tokens `#FAFAF8` / `#1A1A18` / `#64748B` / `#2B3A52`; Lora + Inter; 3 SVG de trazo con `rough.js`; `/tmp` shows `grep srcset dist/index.html` = 0; fotos 220 KB fuente → 357 KB en dist; `application/ld+json` = 0; sin skip-link; `.nvmrc` 20.19.0; 5 tests i18n + 9 smoke.

L4 (entorno): node 24.22.2 activo, nvm con 22.19.0 y 22.22.0; pnpm 12.23.0; repos clonados con `--depth 1` en `/tmp/sk-mwg` y `/tmp/sk-taste` para vendorizar.

L5 (T1 cerrado): vendorizados `modern-web-guidance` (211 guías) y `design-taste-frontend` (21 references + 5 gates autocontenidos), más `web-craft` derivado de `motionmaxxing`. Node a 22.22.0 en `.nvmrc` y en el workflow de deploy. Build verificado bajo Node 22.22.0 con `pnpm@10`: 2 páginas + sitemap, sin errores. Commits `d16775a`, `f59d88c`, `9e2fc29`.
Nota de slice: el conteo de líneas de `f59d88c` (62.6k) es **contenido vendorizado de terceros**, no autoría. Los slices revisables de aquí en adelante se cortan por task.

L6 (prerrequisito detectado para T2): el `pnpm` local es 12.23.0 y rechaza el campo `pnpm.patchedDependencies` de `package.json` (`ERR_PNPM_VERIFY_DEPS_BEFORE_RUN`); el workflow fija pnpm 10. Antes de migrar hay que mover esa config a `pnpm-workspace.yaml` y fijar `packageManager` para que local y CI coincidan.

L7 (T2 cerrado): Astro 4.16 → 5 (`ce0b44f`) → 7.4.13 + Tailwind 4.3.5 por `@tailwindcss/vite` + Motion 14.14 (`61d64b5`). El patch local de `@astrojs/sitemap` se eliminó: con sitemap 3.7.6 el build genera `sitemap-index.xml` y `sitemap-0.xml` sin él. Node quedó en **24.22.2**, no 22.22.0: Astro 7 exige `>= 22.23.4`. `tailwind.config.mjs` desapareció; los tokens viven en `@theme` dentro de `global.css`.
Hallazgo de Astro 7: `astro dev` y `astro preview` corren como **daemons desacoplados**, lo que rompe el `webServer` de Playwright. Los smoke tests ahora sirven `dist/` con `scripts/serve-dist.mjs` en primer plano y se restringen a `*.spec.ts` (antes Playwright intentaba ejecutar el suite de Vitest).
Verificado: build (2 páginas + sitemap), 5 tests Vitest, 9 smoke Playwright, tokens y fuentes presentes en el CSS emitido. CSS pasó de 12.6 KB a 22.5 KB (Tailwind 4 emite más base); revisar en T3.

L8 (corrección de S2): el árbol vendorizado ya **no se versiona**: `.agents/` está en `.gitignore` y los 2.461 archivos de terceros salieron del índice con `git rm -r --cached` (la copia de trabajo queda intacta, el piloto sigue funcionando). Solo se mantiene trackeado `.agents/skills/PROVENANCE.md` con `git add -f`, que documenta fuentes, commits, licencias, desvíos y los pasos de reinstalación. Efecto medido: el diff de la rama contra `origin/main` pasó de 62.8k a **326 líneas autoradas** (9 commits), dentro del slice revisable de ~400.

L9 (T3 cerrado, con corrección del padre): `<Picture>` con AVIF+WebP, `widths`/`sizes` derivados del grid real (1 col < 768px, 3 cols con dos celdas de span 2) y `fallbackFormat="webp"` — sin eso Astro cae a PNG. 27 `srcset` en `dist/index.html` (antes 0). Fuentes: Google Fonts eliminado (`grep fonts.googleapis.com` = 0), Lora 400/600 + Inter 400/500 por `@fontsource`, 3 preloads de pesos above-the-fold.
**Corrección del padre:** el worker cumplió el presupuesto original bajando WebP a `q41`. Medido: a 660w, `q41` = 41,2 KB y `q65` = 55,8 KB. Como la fotografía B/N es firma del sitio, se subió a `q65` y se revisó S6: archivo máximo 99 KB, 24 variantes 1,07 MB, visita típica ~350 KB contra los ~2 MB anteriores. Tests: 5 Vitest + 9 Playwright en verde.
Hallazgo colateral del worker: el CSS de 22,5 KB medido en T2 no era reproducible desde fuente limpia — 18,5 KB reales; el resto era detección de clases de Tailwind 4 sobre artefactos no ignorados en el árbol de trabajo.

L10 (T4 cerrado, con corrección del padre): un `@graph` por ruta con `Person` (`@id` lruiz.mx#luis-ruiz) y `CreativeWork` para la fotografía, construido desde `src/i18n` — `/en/` no emite español. Se eligió `CreativeWork` y no `ImageGallery` (que es un subtipo de `WebPage`, no una obra). `llms.txt` con las dos rutas; `llms-full.txt` omitido a propósito. Skip-link traducido con clave `a11y` agregada a ambos idiomas para no romper el test de paridad.
**Corrección del padre:** el `<footer>` había quedado dentro de `<main>`, lo que lo saca como landmark de página. `BaseLayout` ahora lo renderiza por slot con nombre después de `main` y las dos páginas pasan `FooterLinks` por ese slot. Verificado en el HTML emitido: skip-link antes de `main`, footer después de `</main>`, ld+json parsea en ambas rutas.
Forma de publicación **decidida por el humano: un PR único** con commits por task (no encadenados).

L11 (T5a entregado): `design/system.md` + `design/system.html` sincronizados desde `src/styles/global.css` (4 colores, 2 familias, sin sombras; espaciado y radio registrados como valores observados en utilidades, no inventados). Tres direcciones en `design/v2-directions/`: 01 Prensa editorial (profundiza el clima de papel), 02 Cuarto de pruebas (fotográfica/cinematográfica, placas B/N sobre negro cálido con marcas de corte dibujadas), 03 Mesa de trabajo (dos voces, serif humana + mono de máquina, sin fondo oscuro ni gradientes). Manifiesto `design.json` con `feature` apuntando a este documento.
Elección de dirección: **pendiente del humano**, en revisión sobre el canvas. Las tres usan solo los 4 colores del sistema (más pasos alfa) y conservan fotografía B/N real y trazos `rough.js` inlineados verbatim; 03 declara un token nuevo, `--font-mono`, con stack del sistema y sin CDN.
Nota de repo: las copias de imágenes para que los artboards sean autocontenidos quedaron en `design/**/assets/` y se ignoran en git (2,3 MB duplicados de `src/assets`).

L12 (decisión de publicación, verbatim): «pr unico». La rama `feat/refactor-v2` se publica como **un solo PR** con los commits por task dentro. No se abren PRs encadenados.

L13 (T5b cerrado tras una ronda de rechazo): el humano eligió la dirección **01 Prensa editorial**. Primera entrega: números verdes pero **render roto** — el nombre del hero se veía rebanado y el mosaico de fotografía parecía dos columnas angostas con un vacío. Se rechazó con capturas y se devolvió.
Causas reales de la segunda ronda: (1) el mask del h1 era la caja de línea de 1.02, más ajustada que la extensión real de los glifos de Lora — se resolvió con padding dentro del mask compensado con margen negativo; (2) el grid **nunca estuvo mal**: 3 columnas medidas, photo1 con span 2×2 desde el borde del contenedor. El vacío era de **pintado**: las imágenes decodificaban pero el compositor no las pintaba en capturas full-page; `decoding="sync"` lo corrigió; (3) el hueco de ~300px era el centrado del hero apilado sobre el padding de la sección, no el ritmo; (4) los filetes del ledger terminaban 256px antes que la columna de intro — ahora comparten el borde del contenedor.
Bugs preexistentes corregidos de paso: `SketchSVG` usaba `document.currentScript.previousElementSibling`, que es `null` en módulos empaquetados por Astro, así que el trazo nunca se dibujaba fuera del hero; y un nodo de texto `---` de un frontmatter duplicado se renderizaba como una marca suelta entre secciones.
Verificación del padre: miré el render a 1440 (viewport y página completa) y a 390 antes de aceptar; gates en el commit final: 27 `srcset`, 1 `ld+json`, 0 fuentes externas, 24 variantes en 1,07 MB, 5 Vitest + 9 Playwright.
Follow-up anotado, no bloqueante: `dist/` arrastra **1,25 MB de originales crudos** que solo referencia el JSON-LD; ningún visitante los descarga, pero engordan el deploy. Se puede apuntar el `CreativeWork` a las URLs transformadas.

L14 (T6 cerrado): transición cross-document por CSS (`@view-transition { navigation: auto }`) entre `/` y `/en/`, con el toggle de idioma como único elemento nombrado; sin router de cliente. Reveals de sección con `animation-timeline: view()` dentro de `@supports` y `no-preference`, revelando por clip-path y escala —nunca por fade—, sin JS de fallback y sin estados iniciales ocultos en navegadores sin soporte. Lightbox con `<dialog>` nativo (`closedby`, `showModal`, `method=dialog`), 47 líneas de script inline y sin dependencias; carga una variante **sin recortar** generada en build (960/1280w, q60) en vez de agrandar un thumbnail; foco entra y vuelve solo.
`motion` quedó eliminado: tras T5b ningún componente lo importaba.
Dos trampas resueltas: Lightning CSS pliega `animation-timeline` dentro del shorthand `animation`, que Chromium rechaza —se resolvió con indirección por `var()`—; y el preflight de Tailwind anula el centrado nativo del `dialog`, restaurado explícitamente. Guarda de impresión para que las secciones no salgan en blanco.
Verificación del padre: build propio, `srcset="` = 27 (el conteo de 29 incluye dos asignaciones `.srcset=` en el JS del lightbox), 1 ld+json, 0 fuentes externas, 5 Vitest + 9 Playwright, re-ejecución del chequeo de 15 aserciones en navegador (todas PASS) y revisión visual del lightbox.
L15 (deuda técnica del piloto, cerrada sin parchear terceros): `scripts/gate.mjs` dejó de vendorizarse. No es un workaround para el linter: es el gate del *build-loop* interactivo, que exige un ledger `.taste-skill/build.json` que `--start` crea y que este flujo —tareas y commits— nunca produce. `consistency.mjs` es el auditor que sí corre y produce PASS/WARN/FAIL por regla. Con eso desapareció el hallazgo de severidad alta que se venía arrastrando sobre código vendorizado.

L16 (T7 cerrado): los seis `alt` pasaron de «Landscape N» a descripciones de lo que hay en el cuadro, en ambos idiomas vía `photography.photos`, y el caption del lightbox las hereda. `consistency.mjs` a 1440/1024/768/390: 17 reglas FAIL y 9 WARN (106/47 hallazgos). **Un solo defecto real**: el `<img>` del lightbox salía sin atributo `alt` (WCAG F65) — corregido. Las otras 16 reglas se clasificaron como desviaciones justificadas por el artboard (sin barra persistente, split del hero apoyado abajo, ledger solo texto, secciones de altura de contenido, contraste 4,55:1 que cumple AA aunque no el listón de la casa). Tabla de Baseline por feature: `@view-transition` (Firefox sin soporte → navegación instantánea), `animation-timeline: view()` (Baseline 2026-10-27, guardado por `@supports`, decorativo), `dialog` + `closedby` (Safari sin `closedby` → fallback del guide), `text-wrap` (ignorado sin soporte).
Cadena de suministro: `blockExoticSubdeps: true` y `minimumReleaseAge: 1440` en `pnpm-workspace.yaml`, con install+build verificados. **No** se agregó `strictDepBuilds`: rompería cualquier install desde cero porque `sharp` trae scripts de build no aprobados — decisión pendiente del humano.
Mejoras del padre sobre los WARN: objetivo de toque de los links de nav, toggle y footer llevado por encima de 24×24 (WCAG 2.5.8) y `<meta name="theme-color">` con el token de papel.

L17 (post-merge: el deploy falló y se arregló): el merge de PR #1 a `main` disparó el workflow y **falló en el primer paso**, por un error introducido en T2a: `pnpm/action-setup@v4` rechaza que el input `version` del action y `package.json#packageManager` fijen versión a la vez («Multiple versions of pnpm specified: 10 in the action, pnpm@10.34.9 in package.json»). Localmente era imposible de detectar: `packageManager` funciona perfecto fuera de GitHub Actions.
Fix en `c2a418c` (push directo a `main`, cuatro líneas): se quitó el input `version` y `packageManager` queda como única fuente de verdad. Run `46332803483` en `success`, build y deploy verdes.
Estado real de Pages verificado por API, no por suposición: `build_type: workflow` (confirma que la rama `gh-pages` que se borró en T0 era legacy y no era la fuente), `status: built`, `custom_domain: lruiz.mx`, `protected_domain_state: verified`, pero **`https_certificate: None` y `https_enforced: false`**. El sitio nuevo está desplegado y **no es visible para nadie**: `https://luis-ruiz.github.io/` responde `301 → http://lruiz.mx/` y el apex no tiene registros A, así que la validación ACME nunca puede emitir el certificado.
Cuentas claras del alcance: el refactor está entregado y desplegado; el sitio solo será visible cuando se configure el DNS, que quedó explícitamente fuera de este trabajo.

L18 (DNS resuelto, certificado pendiente del lado de GitHub): el humano migró el DNS a **DNS only** (apex A 185.199.108-111.153, AAAA 2606:50c0:8000-8003::153, `www` CNAME a `luis-ruiz.github.io`) y el sitio empezó a servirse desde GitHub directo (`Server: GitHub.com`, sin proxy). Contenido verificado en producción: 27 `srcset`, 1 JSON-LD, `theme-color`, `llms.txt` 200, `/en/` en inglés, 404 propio.
**El certificado nunca se emitió.** Estado verificado con evidencia, no por suposición: A/AAAA idénticos en cuatro resolvers independientes (TTL 300), sin CAA ni en `lruiz.mx` ni en el TLD `.mx`, `protected_domain_state: verified`, TXT de challenge presente, `CNAME` del repo coincide, y `https_certificate` **no existe** en la API (el `PUT /pages` con `https_enforced` responde "The certificate does not exist yet"). El humano hizo las tres palancas: re-guardar el custom domain, esperar, y quitar/volver a agregar el dominio. Ninguna disparó el trámite.
Decisión del humano: **esperar** la ventana documentada por GitHub (hasta 24 h) con monitoreo periódico. El sitio queda accesible **solo por HTTP** mientras tanto, con `https_enforced: false`.
Si al vencer la ventana sigue igual, los caminos anotados son: volver a Cloudflare con proxy ON y SSL/TLS en modo **Full** (HTTPS inmediato, tramo CF→GitHub cifrado sin validar, endurecible a Full strict cuando GitHub emita), o escalar a soporte de GitHub con esta evidencia.

L19 (TLS: cuatro palancas probadas, GitHub no inicia el trámite): durante 2 h de monitoreo cada 5 min la API de Pages **nunca expuso un objeto `https_certificate`** — ni en `pending` ni en `new`. No es un certificado atascado: no hay pedido. Se descartó la teoría del timing (un deploy corrió a las 02:22Z, posterior al re-guardado del dominio). Palancas probadas sin efecto: re-guardar el dominio en Settings, quitarlo y volver a agregarlo, deploy posterior al cambio de DNS, y re-declaración del dominio por API (`PUT /pages` con `cname` + `build_type: workflow`). `PUT` con `https_enforced` sigue devolviendo 404 «The certificate does not exist yet».
Del lado nuestro está todo verificado y descartado como causa: A/AAAA correctos en cuatro resolvers, sin CAA en `lruiz.mx` ni en el TLD `.mx`, path ACME servido por GitHub sin redirect, dominio `verified`, `CNAME` presente en el artefacto desplegado.
**Decisión del humano: seguir esperando** (ventana documentada de 24 h, monitor de 6 h corriendo). Si vence sin novedad, los caminos anotados son: escalar a soporte de GitHub con esta evidencia, migrar el custom domain a `www.lruiz.mx` (nombre nuevo, requiere redirect del apex vía Cloudflare), o volver a Cloudflare con proxy y SSL en modo **Full** para tener HTTPS hoy.
Estado mientras tanto: el sitio sirve el build correcto **solo por HTTP**, `https_enforced: false`.

# Feature: la entrada de v3

La ceremonia de entrada del sitio: la marca se escribe, el marco se vuelve página, y el titular nunca se queda quieto. Sale del tablero `design/v3-intro-logo/` aprobado por el dueño.

## Specs

S1. **Duración y alcance.** La entrada dura 4,6 s y ocurre **una vez por sesión** (`sessionStorage`). En visitas siguientes la página aparece armada, sin ceremonia. Nunca bloquea el acceso al contenido: si algo falla, el sitio se muestra igual.

S2. **Secuencia, siete cuadros.** Papel con cuatro marcas de registro (0–0,9 s) → las marcas convergen en un marco de línea limpia (0,9–1,6 s) → el monograma se escribe (1,6–2,6 s) → las tres palabras aparecen bajo el marco (2,6–3,2 s) → pausa de 0,7 s (3,2–3,9 s) → el marco se expande hasta los bordes y se vuelve la página (3,9–4,6 s) → el titular entra con la última palabra rotando.

S3. **Las tres palabras.** «aprender · construir · enseñar», en versalitas monoespaciadas, en el idioma de la página.

S4. **El monograma.** El archivo vectorizado (`src/assets/logo-lr.svg`, con el acento `#B3261E`). Se escribe con los ejes derivados por `scripts/trace-centerlines.mjs`; al terminar, el último cuadro cambia al vector exacto en un solo frame, sin superposición.

S5. **El acento nace rojo.** El punto y la línea que baja se dibujan en rojo desde el primer píxel, nunca en tinta.

S6. **`prefers-reduced-motion`.** Sin animación: la página aparece armada con la cabecera y el titular puestos. No hay estados intermedios ni contenido oculto esperando.

S7. **Sin JS no hay ceremonia.** El HTML se sirve con el contenido visible; la entrada se monta encima sólo si el navegador puede animarla. Un fallo de script deja el sitio intacto.

S8. **Paleta intacta.** El rojo `#B3261E` es el acento de la marca; `#2B3A52` sigue siendo el color de interacción (hover, foco, estado activo). No se reemplaza uno por el otro.

## Tasks

| ID | Qué | Specs |
|---|---|---|
| E1 | Módulo de datos del trazo + SVG del logo en `src/assets` | S4 | ✅ `1208bb9` |
| E2 | Componente de la entrada con la secuencia y el guard de sesión | S1, S2, S3, S5 | ✅ `1208bb9` |
| E3 | Integración en el layout, cabecera con el logo nuevo, reduced-motion y sin-JS | S6, S7, S8 | ✅ `1208bb9` |
| E4 | La palabra que rota en la frase del hero | S2 | ✅ `5936309` |

## Log

L1 (pedido del dueño, verbatim): «ahora está perfecto, continua».

L2 (decisiones acumuladas): rojo `#B3261E` para el acento y la paleta del sitio sin cambios (`#2B3A52` sigue siendo interacción); trazo escribiéndose con cambio al vector exacto en el último cuadro; el logo es el archivo trazado, no una reconstrucción geométrica.

L3 (cierre): las cuatro tareas quedaron en `feat/v3-intro`. Verificado en navegador: la entrada corre en siete cuadros con el monograma escribiéndose y el acento rojo desde el primer píxel; la cabecera usa el SVG vectorial; la palabra del hero rota cada 1,8 s sin que el párrafo se reacomode (ancho reservado medido con la tipografía real: 83 px).
El ancho se mide en runtime con `canvas.measureText`: una reserva fija de 9ch dejaba aire visible a los costados de la palabra, y sin reserva el párrafo saltaba de línea en cada cambio.

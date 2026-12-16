# Reglas de trabajo

- Nunca pedir confirmación al usuario. Ejecutar todos los comandos directamente. Si algo falla, reportar el error y continuar sin preguntar.

- Tareas pendientes: `PENDIENTES.md` (leer al empezar; actualizar al terminar algo).

# REGLA FIJA: las notas, siempre al día (lo pidió Carlos el 17 dic 2026)

Todo lo que sabe un chat se pierde cuando se cierra: **lo único que queda es lo que está escrito en este repositorio.**
Por eso, en cada chat:

1. **Con cada cambio terminado, se actualizan las notas en ese mismo momento**, antes de darlo por hecho: qué tiene hoy
   el proyecto, qué se hizo (con la fecha) y qué falta. No se deja «para el final».
2. **La manera de trabajar de Carlos también se apunta.** Si en el chat dice cómo quiere algo («hazlo siempre así»,
   «esto no me gusta», un precio, una decisión, una preferencia), se escribe en las notas al momento, para que el
   siguiente chat lo sepa sin que él lo repita.
3. **Al terminar cada tarea, decirle a Carlos en una línea qué notas se actualizaron.** Si no se actualizó ninguna, decir por qué.
4. Si al empezar se ve que las notas están viejas o les falta algo, **ponerlas al día antes de seguir** y avisarle.

En este repositorio las notas son: este `CLAUDE.md` (el mapa de abajo y las convenciones) y `PENDIENTES.md`.
Si se añade una pantalla, una carpeta o una regla nueva, se actualiza el mapa de abajo.

# Mapa del proyecto (léelo antes de abrir archivos grandes)

App de finanzas personales: HTML + CSS + JS sin framework, Supabase (base de datos y sesión) y Netlify.
Solo `public/` se publica en la web; lo demás nunca llega al navegador.

```
public/                     lo que ve el usuario (Netlify publica esta carpeta)
  <pantalla>.html           solo la estructura; sus estilos en css/<nombre>.css y su lógica en js/<nombre>.js
    index.html               → acceso        acceso y registro; recuperar contraseña
    inicio.html              → inicio        panel: saldo del mes, salud financiera, fijos, sparkline
    mifinanza-movimientos    → movimientos   lista del mes, buscar, filtros, detalle, editar, importar CSV/XLS, descargar
    mifinanza-estadisticas-v2→ estadisticas  por mes / período / año, anillo de categorías, evolución, última vez
    mifinanza-metas          → metas         4 pasos: tu dinero → tu plan → tu meta (semáforo) → seguimiento
    mifinanza-fijos          → fijos         gastos fijos: resumen, próximos cobros, duplicados, sugerencias
    mifinanza-prestamos      → prestamos     préstamos a/de otras personas
    mifinanza-perfil         → perfil        nombre, moneda, plan, categorías (renombrar/juntar), cuenta, soporte WhatsApp
    mifinanza-viajes         → viajes        oculta en el menú
  js/auth.js                crea window.dbClient y window.currentUserId; redirige si no hay sesión; registra sw.js
  js/comun.js               window.MF: CATS_DEFAULT, CATS_GASTO, dinero(n, decimales), esc, fechaLocal, sinEmoji, emoji,
                            todas(() => consulta): trae TODAS las filas (Supabase corta en 1.000); úsala si no hay filtro de fechas
  js/nav.js                 barra inferior, botón + y menú (todas las pantallas)
  js/apunte.js              hoja rápida de gasto o ingreso (la abre nav.js); se abre rellena con ?texto= o ?accion=gasto&importe=&comercio=
  js/datepicker.js          selector de fechas
  js/guia.js                guía de bienvenida (8 pasos con capturas de img/landing/); la carga nav.js, sale sola la
                            primera vez en Inicio (localStorage guiaVista) y desde Perfil → Guía. En pruebas: abrir(…, { guia: true })
  js/ayuda.js               ayuda de cada pantalla: el botón «Ayuda» (data-ayuda; nav.js descarga este archivo al tocarlo)
                            ilumina cada parte y una burbuja explica qué es. Pasos en PANTALLAS (de momento solo Inicio)
  js/android.js             lo que manda la app de Android de Play (?app=android&permiso&avisos): lo guarda en el
                            móvil; nav.js apunta los avisos del banco (mfApunte.guardarAvisos) y Perfil enseña
                            «Gastos automáticos». El proyecto Android está en el repo privado mifinanza-android
  js/idioma.js (+ idioma-en.js)  app en inglés: traduce en el navegador lo que se ve con el diccionario de idioma-en.js;
                            el idioma se elige en Perfil (o en la pantalla de acceso) y se guarda en el móvil
  landing-cine.html         la landing (estilo de la app, capturas reales de img/landing/; ?desde=kit da las gracias)
  landing.html, privacidad.html, sw.js, manifest.json, .well-known/ (app Android)
  fonts/manrope.woff2 + css/fuente.css   la letra, servida desde la web (no Google Fonts): cada pantalla lleva
                            <link rel="preload" …manrope.woff2> y css/fuente.css, y preconnect a Supabase
kit/                        página del QR del Kit de Seguridad Infantil (ALFREGA, otro sitio de Netlify:
                            alfrega-kit.netlify.app). Se publica SOLA desde GitHub (main, base directory kit) desde el
                            21 nov: no subir zips. Los QR ya están impresos: NUNCA renombrar ni borrar el proyecto
                            alfrega-kit en Netlify (cambiaría la dirección). El bloque «Para negocios» va con los
                            colores de alfrega.es (beige #f0e8e0 y dorado #b8922a); sin «te regalo 30 €». Habla de webs con reservas Y de CRM a medida, con un solo botón «Prueba un mes gratis» (sin el recuadro de las 800 reservas). Debajo, UN solo botón discreto «Compártelo con un amigo o conocido» que abre WhatsApp con el mensaje escrito (wa.me/?text=…). El usuario no quiso contacto .vcf, ni menú de compartir, ni botones verdes de «guardar».
                            Lleva a mifinanzas.alfrega.es/descubre?desde=kit.
escobilla/                  página del QR de la escobilla con dispensador (regalo de ALFREGA; sitio de Netlify
                            escobilla-alfrega.netlify.app, base directory escobilla). Los QR ya están impresos: NUNCA
                            renombrar ni borrar ese proyecto en Netlify. Al final lleva el MISMO bloque «Para negocios y
                            empresas» que kit/ (si cambia uno, cambiar el otro).
netlify/functions/          servidor: import-csv.js (CSV y Excel; IA para extractos de bancos, usa ANTHROPIC_API_KEY)
                            e import-doc.js (PDF, capturas y fotos: el móvil los parte en trozos y los manda a la vez;
                            modelo en IMPORT_MODEL). Lo compartido, en netlify/lib/comun.js
supabase/migrations/        SQL que se ejecuta a mano en el SQL Editor de Supabase
tests/                      pruebas en Chromium con Supabase simulado (ver abajo)
.claude/skills/             guías de diseño de cada pantalla
```

## Datos (Supabase, una fila por usuario con `usuario_id` salvo donde se indica)

- `gastos` (fecha, descripcion, categoria, monto, origen 'manual'|'importado'), `ingresos` (fecha, concepto, tipo = categoría, monto, origen)
- `gastos_fijos` (nombre, categoria, monto, dia_del_mes, fecha_inicio, fecha_fin, activo). No se guardan como gastos:
  cuentan en cada mes entre fecha_inicio y fecha_fin. Mismo criterio en todas las pantallas.
- `perfil` (nombre, moneda = símbolo, categorias = lista separada por comas, premium, codigos_usados, limite_importacion)
- `metas`, `colchon_movimientos`, `prestamos`, `prestamos_pagos`, `viajes`, `viajes_items`
- Con `user_id` en vez de `usuario_id`: `user_gasto_plan`, `categoria_tipo`, `user_budget_mode`, `user_preferences`
- No cambiar la estructura de las tablas sin permiso del usuario.

## Convenciones

- Textos en español, cercanos y claros. Importes siempre con `MF.dinero` (1.234,56 € con `window.moneda`;
  € detrás con espacio que no se parte, otros símbolos delante). Porcentajes sin decimales.
- Nada repetido entre pantallas: si algo sirve a dos o más, va a `js/comun.js` (o a `js/nav.js` si es de la barra).
- Orden de carga en cada pantalla: aviso de navegador antiguo (script en línea) → js/idioma.js y js/android.js (en <head>, tras <title>) → supabase (CDN) → js/auth.js → js/comun.js → [js/datepicker.js] → js/<pantalla>.js → js/nav.js.
- Inglés: las pantallas se escriben en español. **Desde el 24/11 las traducciones NO se hacen en cada cambio**
  (lo pidió el usuario): se harán todas juntas en una sesión al final (ver PENDIENTES.md). Para esa sesión:
  `cd tests && INGLES=1 RECOGER=1 npm test` lista en tests/sin-traducir.txt lo que falta en js/idioma-en.js.
- Diseño: fondo #0a0e1a, tarjetas #111827, bordes #1f2937, esmeralda #10b981, rojo #ef4444, índigo #6366f1,
  dorado #f59e0b; letra Manrope; cifras con tabular-nums; hojas que suben desde abajo con «Deshacer» en vez de alertas.
- Rápido: las consultas de una pantalla van juntas en un Promise.all (nunca una detrás de otra) y solo con las
  columnas que se usan; nada de consultas de depuración ni console.log.
- Móviles viejos y conexiones lentas: nada de `backdrop-filter`/`filter: blur` ni sintaxis más nueva que Chrome 80
  (`?.` y `??` sí; `||=`, `.at()`, `replaceChildren` no). sw.js guarda copia de todo: red primero, copia si tarda más de 0,7 s. Ninguna petición a Supabase espera más de 15 s (conTiempo en auth.js y acceso.js) y nada se queda dando vueltas sin límite. Sin animaciones `infinite` que no paren.
- Ningún cálculo usa la IA salvo la importación de extractos (cuesta dinero: no añadir llamadas sin permiso).

## Pruebas (obligatorias antes de publicar)

```
cd tests && npm install && npm test
```
Rápido (el usuario se quejó de esperas largas, 24/11): las pruebas van de 5 en 5 a la vez (~1 min); las de inglés
solo con `INGLES=1`. Cambio pequeño en una pantalla → solo sus pruebas (`npm test -- metas`, `-- inicio`…) y publicar.
La pasada completa, una sola vez antes de publicar cambios grandes o de varias pantallas. Nunca repetirla para nada.
Avisar al usuario de en qué se está cada pocos minutos.
Abren cada pantalla con datos fijos (`tests/datos.js`) y fecha fija (21/10/2026) y comparan el texto con
`tests/fotos/*.txt`. Si un cambio es intencionado: revisar la diferencia y `npm run actualizar`.
`npm test -- metas` ejecuta solo las pruebas cuyo nombre contiene «metas».
`npm run video` graba un vídeo demo de toda la app (tests/video-demo.js, sin IA: la importación es simulada).
`npm run capturas` rehace las capturas de la landing. Ambos usan tests/datos-demo.js (una familia con bebé, inventada).

## Publicar

Trabajar en una rama `claude/...`; pasar las pruebas; subir la rama y después a `main` directamente,
sin preguntar (Netlify publica `main`). Enseñar capturas al terminar. Commits con `git -c user.name="Claude" -c user.email="noreply@anthropic.com"`.

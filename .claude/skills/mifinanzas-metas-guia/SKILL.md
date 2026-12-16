---
name: mifinanzas-metas-guia
description: Rediseña la pantalla de Metas de MiFinanzas (mifinanza-metas.html) como un recorrido guiado en 4 pasos — entender tu dinero real, hacer tu plan mensual, ponerte una meta realista y seguir el mes — con el estilo visual del dashboard. Úsala cuando el usuario pida mejorar, rediseñar o arreglar Metas, el planificador, el plan mensual, el seguimiento o el colchón.
---

# MiFinanzas — Metas guiadas

## La idea (palabras del usuario)

"Antes de poner una meta, tenemos que entender nuestro dinero." La pantalla guía al usuario
para que se ponga una meta de acuerdo a sus gastos reales, que sea sincero y no se ponga algo
con lo que se vaya a frustrar.

El recorrido que hace el usuario hoy, y que el diseño debe convertir en pasos claros:

1. **Tu dinero real (planificador)**
   - Ingresos: la app toma lo ingresado este mes (ej. 1.380 €). Se puede corregir a mano.
   - Gastos estimados: promedio de cada categoría en los últimos meses CERRADOS con datos
     ("lo realista, no lo que creemos que gastamos"). Cada categoría se marca Necesaria u Opcional.
   - Resultado: saldo del mes. Ej.: −124 € → "estás gastando más de lo que ingresas".
2. **Tu plan mensual**
   - Cómo repartir el dinero: gastos frente a ingresos, separados en necesarios y opcionales,
     en % o en €.
   - Elegir un tipo de ahorro: Básico (10 %), Equilibrado (15 %), Ahorrador (25 %) o Personalizado.
     El usuario elige Equilibrado: "disfrutar y avanzar".
   - La app dice: "si bajas al 85 % podrías ahorrar 207 €/mes".
   - Ajustar categoría por categoría viendo el % en tiempo real (alquiler no se toca,
     gasolina se baja a 60, salidas 160 porque son vacaciones, imprevistos 33 "siempre hay
     un gasto"…) hasta llegar al 85 %.
   - Resultado: de −124 € a ahorrar 207 €.
3. **Tu meta** (ahora sí, con base real)
   - Nombre, mes de inicio y de fin.
   - La app calcula lo acumulado de verdad (meses cerrados, sin el actual; ej. 730 €), lo que
     queda disponible según el plan en los meses restantes (ej. 621 €) y sugiere el total
     (ej. 1.350 €). Se puede cambiar.
4. **Seguimiento** para que la meta se cumpla
   - Real del mes frente a lo planeado por categoría: las que se pasaron (ej. remesas) y las
     que tienen margen. Se puede repartir lo pasado a otras categorías con margen.

## Cómo mejorarlo

- **Un recorrido, no una página larga**: cabecera con 4 pasos (Dinero · Plan · Meta ·
  Seguimiento). La primera vez se avanza paso a paso con "Siguiente". Después, la pantalla
  abre en Seguimiento, que es lo que se mira a diario, con acceso a los otros pasos.
- **Paso 1**: una sola cifra protagonista (el saldo del mes) con un veredicto honesto. Lista
  compacta de categorías con su media y el interruptor Necesaria/Opcional.
- **Paso 2**: tipos de ahorro como tarjetas que dicen lo que significan en € ("Equilibrado ·
  ahorras 207 €/mes"). Al ajustar, un medidor fijo arriba muestra en vivo el % de gasto frente
  al objetivo y "te faltan X € para tu plan". Ajustes con +/− y campo numérico; siempre visible
  la media real de la categoría.
- **Sinceridad (anti-frustración)**: si una categoría baja por debajo del 50 % de su media real,
  avisar con tono amable ("Tu media es 134 €; bajarlo a 20 puede ser difícil de cumplir").
  Nunca bloquear: el usuario decide.
- **Paso 3, meta realista**: semáforo de realismo comparando el ahorro mensual que exige la
  meta con el ahorro del plan y con lo que el usuario ha ahorrado de verdad de media:
  Realista / Ambiciosa / Difícil, con una frase que lo explique y una propuesta alcanzable.
- **Paso 4, seguimiento de lujo**: resumen del mes ("te quedan 312 € para 9 días · 34 €/día"),
  categorías en tres grupos (pasadas, con margen, fijas), barra real/plan por categoría, botón
  Repartir en las pasadas, y el progreso de la meta con "a este ritmo llegarás en…".
- **Colchón de ahorro**: oculto por decisión del usuario (no sabe dónde ubicarlo). El bloque
  sigue en el HTML con `hidden` y los datos de `colchon_movimientos` no se tocan. No volver a
  mostrarlo sin que lo pida.

## Plan guiado: cómo está hoy (16/12/2026; cada punto lo pidió Carlos)

- «Planifica tus gastos» (o la tarjeta «💪 Disponible con tu plan») abre el plan a pantalla completa **directamente en
  la primera categoría**. NO se pasa antes por el % de ahorro: esa pantalla («¿Cuánto quieres ahorrar cada mes?»,
  10/15/25 % o a medida en % o €) queda en segundo plano («← Objetivo de ahorro» y el botón «objetivo de ahorro ✏️»)
  y solo sale primero si aún no hay ingreso escrito. El medidor del objetivo va plegado en una línea y habla en dinero.
- **Cada categoría planifica y sigue a la vez**: número grande = «meta al mes» (editable, − / +); debajo «Gastado este
  mes» y «Disponible» (en rojo «Te has pasado» si la meta queda por debajo); si se pasó, «Subir la meta a X» y
  «Cubrir con otra categoría» (abre el reparto donde elige él); «Ver gastos (n)». Arriba, «Disponible este mes» de todo.
- Ocultos (no borrados): atajos «Como siempre / −10 % / −25 % / La mitad / Nada» y «Necesario / Opcional».
- Al terminar: tarjeta «Disponible con tu plan» en Tu plan (segunda, tras la de gastos reales) y en Tu meta.
- **Tu plan**: «Disponible con tus gastos reales» (Ingreso en recuadro con lápiz y «↺ Restablecer» / Gastos reales).
- **Seguimiento** (pestaña, pendiente de decidir si se quita): pasadas en tarjeta roja con «Cubrir el gasto con otra
  categoría» y «Planificar esta categoría»; «Saldo disponible» (gastado en rojo vs plan en verde) pegado a las que
  tienen saldo; cada categoría en su cajita con casilla «Saldo» y «Ver gastos». Sin «Cubrir con lo que sobra» ni
  «Cubrir todo» (le daban fallos). El plan va en euros enteros y lo gastado con céntimos: al cubrir, la pasada sube
  hasta `Math.ceil(gastado)`.
- **Quien entra sin meses cerrados**: «Aún no tenemos tus gastos», cómo funciona la app y plan con lo que cree que gasta.
- Ojo: las escrituras a Supabase necesitan `.then()`/`await` (sin eso no se envían: así se perdía el ingreso).

## Contrato técnico (no romper)

- Archivos: `public/mifinanza-metas.html` (estructura), `public/css/metas.css` y `public/js/metas.js`
  (sin framework; Supabase por CDN, `js/auth.js`, `js/comun.js`, `js/datepicker.js`, barra y + en `js/nav.js`).
- Tablas y lo que se usa de ellas (no cambiar estructura sin permiso):
  - `metas`: `nombre, icono, monto_objetivo, monto_actual, fecha_inicio, fecha_limite, es_principal`.
  - `colchon_movimientos`: entradas y retiradas del colchón (`tipo, monto, descripcion, fecha, activo`).
  - `user_gasto_plan` (`categoria, monto`): el plan por categoría.
  - `categoria_tipo` (`categoria, tipo, es_fijo`): necesaria/opcional y fija.
  - `user_budget_mode` (`ingresos_override`), `user_preferences` (`seguimiento_activos`, grupos
    del plan), `perfil` (`perfil_presupuesto`).
- Cálculos que son la base de la confianza del usuario y no se cambian sin decirlo:
  medias por categoría con los 3 últimos meses cerrados; ahorro real acumulado solo con meses
  cerrados; los fijos cuentan cada mes que están activos (mismo criterio que Estadísticas).
- Fallo conocido: `renderFondo` solo muestra la meta con icono 💰; si se elige otro emoji la
  meta "desaparece". Hay que mostrar la meta principal sea cual sea su icono.
- Sistema visual del dashboard (`inicio.html`): `#0a0e1a`, `#111827`, esmeralda `#10b981`,
  rojo `#ef4444`, dorado `#f59e0b`, índigo `#6366f1`, Manrope, cifras `tabular-nums`, cristal
  en la tarjeta principal. Importes en formato español con `window.moneda`. Porcentajes sin
  decimales salvo cuando importan (85 %, no 85,00 %).
- Ningún cálculo usa la API de Claude: todo en el navegador.

## Proceso

1. Leer `CLAUDE.md` (mapa) y buscar en `js/metas.js` solo las funciones que hagan falta.
2. Rediseñar por pasos y pasar `cd tests && npm test` (incluye los 4 pasos); probar a mano cambiar
   tipo de ahorro, ajustar categorías, crear y editar meta y repartir.
3. Pasar las pruebas, publicar en `main` sin preguntar y enseñar capturas.

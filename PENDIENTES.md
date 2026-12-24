# Tareas pendientes

## URGENTE · Seguridad (2 dic 2026)

- **22 dic**: Supabase volvió a avisar por correo (aviso del 20 dic, «Table publicly accessible»): sigue SIN ejecutarse
  el SQL de abajo. Se le explicó a Carlos por qué pasa y se le dio el prompt para que lo ejecute con la extensión de Chrome.

- **24 dic**: según el chat central, el SQL del candado **ya se ejecutó hoy** (lo hizo Carlos con la extensión desde el chat
  de su ordenador): las cinco tablas salen con `rowsecurity = true` y la política «solo lo mio»; antes se comprobó que
  todas tuvieran `usuario_id` y que no hubiera filas sin dueño. **Este chat no lo ha comprobado en Supabase** (no tiene acceso).
  **NO darlo por cerrado todavía.** Faltan dos cosas: 1) el resultado de Security Advisor tras «Rerun»;
  2) que Carlos confirme en su móvil que Préstamos muestra lo mismo que antes y deja añadir un pago.

- [~] (ejecutado el 24 dic, pendiente de las dos comprobaciones de arriba) **Ejecutar `supabase/migrations/rls_cinco_tablas.sql`** en el SQL Editor del proyecto «Mifinanzas»: pone el candado (RLS) a 5 tablas que estaban abiertas a cualquiera (aviso de Supabase del 28 nov): `colchon_movimientos`, `viajes`, `viajes_items`, `prestamos` y `prestamos_pagos`. Cada usuario ve solo lo suyo (por `usuario_id`). Probado en local. Antes de ejecutarlo, mirar con la consulta de solo leer que no tengan ya otras reglas abiertas ni filas sin `usuario_id`.
- [ ] Avisos menores del mismo informe: la función `generar_gastos_fijos` sin `search_path` fijo, y la protección contra contraseñas filtradas desactivada en Auth (en el plan gratis puede no estar disponible).


Lista viva: al empezar una conversación nueva, leer esto y `CLAUDE.md`. Al terminar algo, quitarlo de aquí.

## Del usuario (en el ordenador)

- **Ficha de MiFinanza en la Gestión (panel de captación)**: está preparada en `estetica-web`
  (`src/app/captacion/clientes.ts`) pero falta que Carlos pulse «Merge pull request» en
  github.com/carlosalfredogarcia/estetica-web/pull/181 (el chat no pudo unirlo). Abierto a 17/12.
- **Si la app vuelve a tardar en abrir** y sale «Nuestro servidor está tardando en contestar»: mirar el estado del
  proyecto en Supabase (el 15/12 no se pudo comprobar desde el chat si el lento fue Supabase o su internet).

- **«Continuar con Google»**: configurado en Google Cloud y Supabase, pero el botón está APAGADO (24/11) hasta que
  Google apruebe la app (Google Auth Platform → Público → «Publicar app», con la información de la marca completa).
  Cuando esté aprobada: en public/js/acceso.js poner `GOOGLE_LISTO = true`.

0. **Icono de la app de Google Play**: la web y la app instalada desde el navegador ya usan el logo
   nuevo (`public/icon.svg`, `icon-512.png`), pero la app de Play (TWA com.mifinanza.app) lleva el
   icono dentro: hay que volver a generarla (Bubblewrap o PWABuilder) con `icon-512.png` y subir
   una versión nueva a Play Console.

1. **Supabase → SQL Editor**: ejecutar `supabase/migrations/indices_rendimiento.sql` y
   `supabase/migrations/comprobantes.sql` (no cambian tablas ni datos; el segundo activa los
   comprobantes de Préstamos, que hasta entonces avisan «aún no están activados»).
2. **Límite de importación** (rama `claude/limite-servidor`, sin publicar):
   - Revisar en console.anthropic.com → Usage por qué cada importación de ~400 movimientos costó
     ~70 céntimos (modelo, tokens, otras claves).
   - Netlify → variables: `SUPABASE_SERVICE_ROLE_KEY`, `CODIGOS_DESBLOQUEO` (códigos nuevos; los
     antiguos estuvieron a la vista), opcional `IMPORT_MODEL=claude-haiku-5-5`.
   - Ponerse `premium = true` en su fila de `perfil` para la demo de 411 movimientos.
   - Después, Claude adapta la rama a la estructura nueva (public/js/movimientos.js, netlify/lib),
     añade pruebas y se ejecuta `migration_limite_servidor.sql`.
3. **Google Play** (27/10/2026): 4 testers han aceptado de 12 (5 en la lista; 2 dispositivos con la app
   instalada). Faltan 8: sus 2 dispositivos propios (tablet y otro móvil) + 6 personas reales (grupos de
   testers mutuos, familia, campaña del kit). Los 14 días empiezan con 12 inscritos a la vez; luego pedir
   acceso a producción. No usar cuentas falsas.

## Publicado en `main` (21/11–16/12/2026)

- **Dictado por voz**: en Android la frase ya no se repite (21/11); los céntimos se entienden de todas las formas
  («12 euros 50», «doce cincuenta», «doce con cinco» = 12,05, «noventa céntimos»…) (16/12).
- **Landing**: `mifinanzas.alfrega.es/descubre` (la dirección antigua `landing-cine.html` sigue); el kit lleva ahí.
- **Estadísticas**: resultado + «¿A dónde va tu dinero?» en una tarjeta con barras, sin anillo; 5 categorías y «Ver las N».
  Supabase corta en 1.000 filas: `MF.todas` las trae todas (Estadísticas, Metas, Perfil).
- **Rapidez** (21/11 y 15/12): consultas de Inicio a la vez; letra Manrope servida desde la web; sin console.log; la red
  se espera 0,7 s antes de usar la copia guardada; ninguna petición a Supabase espera más de 15 s; si no hay respuesta,
  Entrar enseña el formulario a los 3 s y dentro sale «Está tardando en conectar» con Reintentar a los 6 s; la pantalla
  de entrar sin animaciones continuas.
- **Acceso**: «Continuar con Google» hecho pero apagado. Recuperar contraseña distingue «sin internet» de «servidor lento».
- **Movimientos**: al borrar o editar, la pantalla no salta arriba.
- **Inicio** (24/11): fuera «Salud financiera»; «A dónde va tu dinero» sube con «Ver estadísticas»; saldo más compacto.
- **Importar** (10 y 15/12): solo la cuenta de Carlos (correo de Gmail sin punto; los puntos de Gmail no cuentan), en la
  app y en el servidor; sin contador ni avisos de límite; fuera la tarjeta del límite en Perfil y el paso de la guía.
- **Metas** (23/11–16/12), en este orden:
  - El ingreso escrito a mano se guarda de verdad (antes la consulta no se enviaba) y tiene «↺ Restablecer».
  - Tu plan: tarjeta «Disponible con tus gastos reales» (Ingreso / Gastos reales) y, debajo, la misma con el plan
    («💪 Disponible con tu plan», toda tocable, botón «Planificar tus gastos»). Sin «Siguiente: mi meta».
  - Quien entra sin datos: «Aún no tenemos tus gastos», cómo funciona la app y plan con lo que cree que gasta.
  - «Planificar» abre directamente las categorías; el objetivo de ahorro (10/15/25 % o a medida) queda en segundo
    plano, plegado en una línea del medidor. El medidor habla en dinero.
  - **Planificar y seguir en la misma pantalla** (16/12): en cada categoría, la meta al mes editable, «Gastado este
    mes» y «Disponible» (rojo si se pasó), «Subir la meta a X», «Cubrir con otra categoría», «Ver gastos» y arriba
    «Disponible este mes» de todo. Ocultos (no borrados) los atajos «Como siempre / −10 % / −25 % / La mitad / Nada»
    y «Necesario / Opcional».
  - Seguimiento: pasadas aparte en rojo con «Cubrir el gasto con otra categoría» (elige él; al cubrir, los céntimos ya
    no dejan la categoría pasada) y «Planificar esta categoría»; «Saldo disponible» con gastado en rojo y plan en
    verde; cada categoría en su cajita con casilla «Saldo» y «Ver gastos».
- **Pruebas**: de 5 en 5 (~1 min) y las de inglés solo con `INGLES=1`.

## Publicado en `main` (17–21/11/2026)

- Dominio nuevo `mifinanzas.alfrega.es` (el antiguo sigue funcionando). Recuperar contraseña vuelve al dominio desde el que se pide.
- Importar: además de CSV/Excel, PDF (10 MB, 20 páginas), capturas y fotos (hasta 10) por `import-doc.js`;
  un solo modelo para toda la importación (variable `IMPORT_MODEL`). Con premium, «sin límite».
- Dictar un gasto por voz (gratis, sin IA): micrófono al lado del importe; entiende «hoy», «ayer», «el lunes», «3 de octubre».
- Botón +: sin «Eliminar todo» (sigue en Perfil → Borrar todos mis movimientos).
- Movimientos: un toque abre Editar. Inicio: a dónde va tu dinero este mes.
- Metas en 3 pasos («Tu dinero» dentro de «Tu plan»); lo que entra se edita en el banner, un solo botón;
  objetivo y restablecer dentro del plan guiado; sin la ventanita «En tiempo real».
- Préstamos: historial por meses.
- Kit: parte «Para negocios» con enlaces a alfrega.es; la web no se regala, el primer mes es gratis.

## Publicado en `main` (25/10/2026)

- Pantalla de acceso nueva (Manrope, aurora y luces vivas, logo propio, cristal con borde de luz, ver contraseña, avisos amables).
- Inicio: porcentajes sin decimales; Saldo → Movimientos, Salud → Metas, Fijos → Gastos fijos.
- Perfil: «Borrar todos mis movimientos» (abre la confirmación de Movimientos con `#borrar-todo`).

## Campaña del kit (300 kits a guarderías, QR → página del kit → MiFinanza)

- Página nueva en `kit/` publicada en alfrega-kit.netlify.app (26/10/2026) con la API de Netlify.
  La clave está en «Secretos de red» (api.netlify.com, tipo Bearer) y caduca: si da 401, pedirle otra.
- El QR impreso abre `alfrega-kit.netlify.app` (confirmado): al conectar ese sitio, las 300 cajas ya llevan a la página nueva.
- Vídeo de Carlos (20–30 s, vertical): subirlo como `kit/img/carlos.mp4` y activar el <video> de «Un mensaje para ti».
- 17/11/2026: la página del kit lleva una parte «Para negocios» (webs con reservas de ALFREGA, WhatsApp, enlace a alfrega.es/negocios y 30 € por recomendar), encima de MiFinanza. Ya publicada.
- 26/11/2026: los enlaces a alfrega.es/negocios llevan `?desde=kit` (página del kit) y `?desde=escobilla` (página de la escobilla): así la Gestión de ALFREGA sabe de dónde vino cada solicitud.
- Carlos decidió **un solo QR** para todas las guarderías (sin enlace distinto por guardería).

## De Claude (cuando el usuario lo pida)

- **¿Quitar la pestaña «Seguimiento» de Metas?** (preguntado el 16/12, sin respuesta): el seguimiento ya está en la
  pantalla de cada categoría del plan. Si dice que sí, Metas queda en dos pasos («Tu plan» y «Tu meta»).
- **Abrir la importación a otra cuenta**: añadir la huella SHA-256 de su correo (en minúsculas; si es Gmail, sin
  puntos) en `public/js/comun.js` y `netlify/lib/comun.js`.

- **Importar, solo para Carlos** (10/12/2026): el botón y la función del servidor solo funcionan con su cuenta
  (huella SHA-256 del correo en public/js/comun.js y netlify/lib/comun.js; para abrírselo a alguien más, añadir su huella
  en los dos). Sin límites ni avisos de límite (SIN_LIMITES en movimientos.js; tarjeta «plan» de Perfil oculta).

- **Sesión de inglés** (al final, cuando el usuario diga que hemos terminado): traducir en js/idioma-en.js todo lo
  nuevo desde el 24/11 (`cd tests && INGLES=1 RECOGER=1 npm test` → tests/sin-traducir.txt) y pasar `INGLES=1 npm test`.

- Metas rediseñada (28/10/2026): veredicto con balanza (paso 1), propuesta de recortes que se aplica y se deshace
  (paso 2), meta sugerida que nunca sale «difícil» y botón «Dejarla en X €» (paso 3), cifra grande de lo que queda
  del mes (paso 4). Vídeo demo parado: el usuario no quiere el vídeo automático; cuando mande su nota de voz,
  hacerlo con Remotion (sus datos reales nunca en el repo: es público).

- Ayuda en cada pantalla (`js/ayuda.js`, botón «Ayuda»): hecha la de Inicio (27/10/2026). Si le gusta, seguir con
  Movimientos, Estadísticas, Metas, Gastos fijos, Préstamos y Perfil (añadir sus pasos en PANTALLAS y el botón
  `data-ayuda` en su cabecera), y decidir si la guía de bienvenida de 8 pasos se queda, se acorta o se quita.

- App de Android 1.1.0 (versionCode 10; el 2 ya estaba usado) enviada a revisión en la prueba cerrada el
  27/10/2026 (repo privado mifinanza-android). minSdk 24: deja fuera Android 5–6 (aviso de 1.057 modelos, aceptado).
  Cuando Google la apruebe: el usuario la prueba en su Samsung (Perfil → Gastos automáticos → activar, pagar,
  reabrir desde el icono) y cuenta qué sale. Próxima versión: versionCode 11.
- Atajo de iPhone para Apple Pay (Atajos → Automatización → Transacción) que abra
  inicio.html?guardar=1&texto=Compra de [Importe] en [Comercio]: necesita que alguien con iPhone lo cree una vez.
- Gasto desde la notificación del banco (Android, el usuario tiene Samsung): se le explicó MacroDroid
  (disparador «Notificación recibida» de la app del banco o Google Wallet → «Abrir sitio web»
  `https://dulcet-raindrop-bf51bd.netlify.app/inicio.html?guardar=1&titulo=[notification_title]&texto=[notification]`;
  con guardar=1 se guarda solo, con «Deshacer»; sin categoría conocida va a «Otros»). `leerMensajeBanco` es genérico
  (cualquier banco; Bizum recibido → ingreso; no guarda códigos, rechazos ni avisos de saldo); casos en
  tests/pruebas/5-bancos.js. Su banco es Santander: cuando tenga un aviso real que no se lea bien, añadirlo ahí.
- Mensaje para los testers de Google Play (qué es, cómo apuntarse, qué probar).
- Borrado de cuenta automático (hoy se pide por WhatsApp): necesita `SUPABASE_SERVICE_ROLE_KEY`.
- Vídeo demo con voz (lo pidió para más adelante): 1) el usuario manda un CSV con los números exactos que
  quiere que salgan → cargarlo en tests/datos-demo.js; 2) manda su nota de voz → reescribir las escenas de
  tests/video-demo.js al ritmo de su voz, grabar (`npm run video`) y mezclar el audio con ffmpeg.

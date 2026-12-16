// apunte.js — apunte rápido de un gasto o un ingreso desde cualquier pantalla (lo carga nav.js).
// El importe va primero con el teclado numérico abierto; debajo, los recientes para repetirlos
// con un toque y las categorías más usadas. La descripción es opcional y, si coincide con uno
// anterior, elige su categoría. Al guardar no hay alerta: un aviso con "Deshacer".
// También se abre ya relleno: mfApunte.abrir('gasto', { monto, descripcion, categoria, fecha, texto, guardar })
// (texto = mensaje del banco, que se lee aquí mismo sin IA).
;(function () {
  const CATS_DEFAULT = MF.CATS_GASTO
  const TOP_CATS = 7
  // Lo que cambia entre apuntar un gasto y un ingreso
  const MODOS = {
    gasto: { titulo: 'Nuevo gasto', tabla: 'gastos', desc: 'descripcion', cat: 'categoria', acento: '#ef4444', textoBoton: '#fff', placeholder: 'Descripción (opcional)', borrado: 'Gasto eliminado' },
    ingreso: { titulo: 'Nuevo ingreso', tabla: 'ingresos', desc: 'concepto', cat: 'tipo', acento: '#10b981', textoBoton: '#052e1f', placeholder: 'Concepto (opcional)', borrado: 'Ingreso eliminado' },
  }
  // Tipos de ingreso (los mismos que en Movimientos); se suman los que el usuario ya haya usado
  const TIPOS_INGRESO = ['💼 Nómina', '💵 Efectivo', '⭐ Extra', '📦 Otro']
  // Funciones de recarga de cada pantalla, para que el gasto nuevo aparezca sin recargar la página
  const RECARGAS = ['cargarMovimientos', 'cargarDashboard', 'recargarDatos']

  const moneda = () => window.moneda || localStorage.getItem('moneda') || '€'
  const fmt = n => MF.dinero(n)
  const { esc, fechaLocal, sinEmoji } = MF
  const emoji = c => MF.emoji(c, '')
  const importeTxt = n => (n % 1 ? n.toFixed(2) : String(n)).replace('.', ',')
  const parseImporte = v => parseFloat(String(v).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'))

  const css = `
  .mfa-fondo { position: fixed; inset: 0; z-index: 400; background: rgba(5,8,16,.74); opacity: 0; pointer-events: none; transition: opacity .2s; }
  .mfa-hoja { position: fixed; left: 0; right: 0; bottom: 0; z-index: 401; max-width: 480px; margin: 0 auto; max-height: 92vh; overflow-y: auto; overscroll-behavior: contain;
    background: #111827; border: 1px solid rgba(255,255,255,.08); border-bottom: 0; border-radius: 24px 24px 0 0; padding: 10px 18px calc(18px + env(safe-area-inset-bottom));
    font-family: Manrope, system-ui, sans-serif; color: #f1f5f9; transform: translateY(100%); visibility: hidden; transition: transform .26s cubic-bezier(.2,.8,.2,1), visibility 0s .26s; box-shadow: 0 -20px 50px rgba(0,0,0,.5); }
  .mfa-abierto .mfa-fondo { opacity: 1; pointer-events: auto; }
  .mfa-abierto .mfa-hoja { transform: none; visibility: visible; transition: transform .26s cubic-bezier(.2,.8,.2,1); }
  .mfa-asa { width: 40px; height: 4px; border-radius: 99px; background: #334155; margin: 0 auto 12px; }
  .mfa-cab { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
  .mfa-tit { font-size: 15px; font-weight: 800; letter-spacing: -.01em; }
  .mfa-x { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #1a2234; color: #94a3b8; font-size: 18px; cursor: pointer; display: grid; place-items: center; }
  .mfa-importe { display: flex; align-items: baseline; justify-content: center; gap: 6px; padding: 10px 0 6px; }
  .mfa-importe input { width: 1ch; min-width: 1ch; max-width: 8ch; background: none; border: 0; outline: none; color: #f1f5f9; font: 800 46px/1.1 Manrope, system-ui, sans-serif; text-align: center; font-variant-numeric: tabular-nums; letter-spacing: -.02em; caret-color: var(--mfa-acento); padding: 0; }
  .mfa-importe input::placeholder { color: #334155; }
  .mfa-mon { font-size: 26px; font-weight: 800; color: #64748b; }
  .mfa-fechas { display: flex; justify-content: center; gap: 6px; margin-bottom: 14px; }
  .mfa-chip { flex: none; border: 1px solid #1f2937; background: #1a2234; color: #cbd5e1; border-radius: 999px; padding: 7px 12px; font: 700 12.5px Manrope, system-ui, sans-serif; cursor: pointer; white-space: nowrap; }
  .mfa-chip[aria-pressed="true"] { background: color-mix(in srgb, var(--mfa-acento) 16%, transparent); border-color: color-mix(in srgb, var(--mfa-acento) 55%, transparent); color: #fff; }
  .mfa-fecha-otra { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; color-scheme: dark; }
  .mfa-lbl { font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #64748b; margin: 0 0 8px; }
  .mfa-recientes { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; margin: 0 -18px 14px; padding-left: 18px; padding-right: 18px; scrollbar-width: none; }
  .mfa-recientes::-webkit-scrollbar { display: none; }
  .mfa-rec { flex: none; display: flex; align-items: center; gap: 8px; border: 1px solid #1f2937; background: #0f1626; border-radius: 14px; padding: 8px 12px 8px 10px; cursor: pointer; color: #f1f5f9; font-family: inherit; text-align: left; }
  .mfa-rec b { display: block; font-size: 13px; font-weight: 700; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mfa-rec small { font-size: 12px; color: #94a3b8; font-variant-numeric: tabular-nums; }
  .mfa-rec .mfa-e { font-size: 20px; }
  .mfa-cats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
  .mfa-cat { border: 1px solid #1f2937; background: #0f1626; color: #cbd5e1; border-radius: 14px; padding: 9px 4px 8px; cursor: pointer; font: 700 11px Manrope, system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
  .mfa-cat span:first-child { font-size: 22px; line-height: 1; }
  .mfa-cat span:last-child { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mfa-cat[aria-pressed="true"] { background: color-mix(in srgb, var(--mfa-acento) 14%, transparent); border-color: var(--mfa-acento); color: #fff; }
  .mfa-nueva { margin: -4px 0 14px; padding: 12px; border: 1px solid #1f2937; border-radius: 16px; background: #0f1626; }
  .mfa-emojis { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; margin-bottom: 10px; }
  .mfa-emojis::-webkit-scrollbar { display: none; }
  .mfa-emojis button { flex: none; width: 38px; height: 38px; border-radius: 11px; border: 1px solid transparent; background: #1a2234; font-size: 19px; cursor: pointer; }
  .mfa-emojis button[aria-pressed="true"] { border-color: #ef4444; background: rgba(239,68,68,.14); }
  .mfa-nueva-fila { display: flex; gap: 8px; }
  .mfa-nueva-fila input { flex: 1; min-width: 0; background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 11px 12px; color: #f1f5f9; font: 600 15px Manrope, system-ui, sans-serif; outline: none; }
  .mfa-nueva-fila button { flex: none; border: 0; border-radius: 12px; padding: 0 16px; background: #ef4444; color: #fff; font: 800 14px Manrope, system-ui, sans-serif; cursor: pointer; }
  .mfa-desc { width: 100%; box-sizing: border-box; background: #0f1626; border: 1px solid #1f2937; border-radius: 14px; padding: 13px 14px; color: #f1f5f9; font: 600 15px Manrope, system-ui, sans-serif; outline: none; }
  .mfa-desc:focus { border-color: #475569; }
  .mfa-sug { display: flex; gap: 6px; flex-wrap: wrap; min-height: 0; margin: 8px 0 0; }
  .mfa-guardar { width: 100%; margin-top: 14px; border: 0; border-radius: 16px; padding: 16px; font: 800 16px Manrope, system-ui, sans-serif; background: var(--mfa-acento); color: var(--mfa-texto-boton); cursor: pointer; box-shadow: 0 10px 26px color-mix(in srgb, var(--mfa-acento) 32%, transparent); transition: opacity .15s; }
  .mfa-guardar:disabled { opacity: .35; box-shadow: none; cursor: default; }
  .mfa-arriba { position: relative; }
  .mfa-voz { position: absolute; right: 2px; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; border-radius: 50%; border: 1px solid rgba(16,185,129,.45);
    background: rgba(16,185,129,.12); color: #34d399; display: grid; place-items: center; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .mfa-voz[hidden] { display: none; }
  .mfa-voz svg { width: 22px; height: 22px; }
  .mfa-voz::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; border: 2px solid currentColor; opacity: 0; animation: mfa-onda 2.4s ease-out infinite; }
  .mfa-voz.mfa-oyendo { background: #ef4444; border-color: #ef4444; color: #fff; }
  .mfa-voz.mfa-oyendo::after { animation-duration: 1.1s; }
  @keyframes mfa-onda { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(1.6); opacity: 0; } }
  .mfa-oido { min-height: 18px; margin: -2px 0 8px; text-align: center; font: 600 13px Manrope, system-ui, sans-serif; color: #fca5a5; }
  .mfa-oido:empty { display: none; }
  @media (prefers-reduced-motion: reduce) { .mfa-voz::after { animation: none; } }
  .mfa-pie { display: flex; justify-content: center; margin-top: 10px; }
  .mfa-pegar { border: 0; background: none; color: #94a3b8; font: 700 13px Manrope, system-ui, sans-serif; cursor: pointer; padding: 6px 10px; }
  .mfa-toast { position: fixed; left: 50%; bottom: calc(110px + env(safe-area-inset-bottom)); z-index: 402; transform: translate(-50%, 20px); opacity: 0; pointer-events: none; transition: all .22s;
    display: flex; align-items: center; gap: 14px; white-space: nowrap; background: #1a2234; border: 1px solid #263248; border-radius: 14px; padding: 12px 14px 12px 16px; color: #f1f5f9; font: 700 14px Manrope, system-ui, sans-serif; box-shadow: 0 14px 30px rgba(0,0,0,.5); max-width: calc(100vw - 32px); }
  .mfa-toast.mfa-ver { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
  .mfa-toast button { border: 0; background: none; color: #a5b4fc; font: 800 14px Manrope, system-ui, sans-serif; cursor: pointer; padding: 4px; }
  `

  let raiz, hoja, inpImporte, inpDesc, btnGuardar, toastEl
  let modo = 'gasto', M = MODOS.gasto
  let estado = null      // { categoria, catManual, fecha }
  let datos = null       // { cats, top, recientes, porDesc } del modo abierto
  const cache = {}       // datos ya cargados de cada modo
  let guardando = false

  function montar() {
    if (raiz) return
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st)
    raiz = document.createElement('div')
    raiz.innerHTML = `
      <div class="mfa-fondo" data-cerrar></div>
      <section class="mfa-hoja" role="dialog" aria-modal="true" aria-labelledby="mfa-tit">
        <div class="mfa-asa"></div>
        <div class="mfa-cab"><span class="mfa-tit" id="mfa-tit">Nuevo gasto</span><button type="button" class="mfa-x" data-cerrar aria-label="Cerrar">×</button></div>
        <div class="mfa-arriba">
        <label class="mfa-importe"><span class="mfa-mon" data-mon-pre></span><input id="mfa-importe" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Importe"><span class="mfa-mon" data-mon-post></span></label>
          <button type="button" class="mfa-voz" hidden aria-label="Dictar el gasto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
        </div>
        <div class="mfa-oido" aria-live="polite"></div>
        <div class="mfa-fechas" role="group" aria-label="Fecha">
          <button type="button" class="mfa-chip" data-dia="0">Hoy</button>
          <button type="button" class="mfa-chip" data-dia="1">Ayer</button>
          <button type="button" class="mfa-chip" data-otra>📅 Otro día</button>
          <input type="date" class="mfa-fecha-otra" tabindex="-1" aria-hidden="true">
        </div>
        <div data-bloque-rec><p class="mfa-lbl">Repetir</p><div class="mfa-recientes" data-recientes></div></div>
        <p class="mfa-lbl">Categoría</p>
        <div class="mfa-cats" data-cats></div>
        <div class="mfa-nueva" data-nueva hidden>
          <div class="mfa-emojis" data-emojis></div>
          <div class="mfa-nueva-fila"><input data-nueva-nombre placeholder="Nombre de la categoría" maxlength="30" aria-label="Nombre de la nueva categoría"><button type="button" data-nueva-ok>Añadir</button></div>
        </div>
        <input class="mfa-desc" id="mfa-desc" placeholder="Descripción (opcional)" autocomplete="off" enterkeyhint="done" aria-label="Descripción">
        <div class="mfa-sug" data-sug></div>
        <button type="button" class="mfa-guardar" disabled>Guardar gasto</button>
        <div class="mfa-pie"><button type="button" class="mfa-pegar">📋 Pegar mensaje del banco</button></div>
      </section>
      <div class="mfa-toast" role="status" aria-live="polite"><span></span><button type="button">Deshacer</button></div>`
    document.body.appendChild(raiz)
    hoja = raiz.querySelector('.mfa-hoja')
    inpImporte = raiz.querySelector('#mfa-importe')
    inpDesc = raiz.querySelector('#mfa-desc')
    btnGuardar = raiz.querySelector('.mfa-guardar')
    toastEl = raiz.querySelector('.mfa-toast')

    raiz.querySelectorAll('[data-cerrar]').forEach(b => b.addEventListener('click', cerrar))
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('mfa-abierto')) cerrar() })
    inpImporte.addEventListener('input', () => {
      inpImporte.value = inpImporte.value.replace(/[^\d.,]/g, '')
      actualizarBoton()
    })
    inpImporte.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); listo() ? guardar() : inpDesc.focus() } })
    inpDesc.addEventListener('input', sugerir)
    inpDesc.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (listo()) guardar() } })
    raiz.querySelectorAll('[data-dia]').forEach(b => b.addEventListener('click', () => {
      const d = new Date(); d.setDate(d.getDate() - +b.dataset.dia); ponerFecha(fechaLocal(d))
    }))
    const otra = raiz.querySelector('.mfa-fecha-otra')
    otra.max = fechaLocal()
    otra.addEventListener('change', e => e.target.value && ponerFecha(e.target.value))
    raiz.querySelector('[data-otra]').addEventListener('click', () => {
      otra.value = estado.fecha
      try { otra.showPicker() } catch { otra.focus(); otra.click() }
    })
    btnGuardar.addEventListener('click', guardar)
    raiz.querySelector('[data-nueva-ok]').addEventListener('click', guardarNuevaCat)
    raiz.querySelector('[data-nueva-nombre]').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); guardarNuevaCat() } })
    raiz.querySelector('.mfa-pegar').addEventListener('click', pegarDelBanco)
    const voz = raiz.querySelector('.mfa-voz')
    voz.hidden = !Reconocedor
    voz.addEventListener('click', dictar)
  }

  function abrir(m = 'gasto', relleno = {}) {
    montar()
    modo = MODOS[m] ? m : 'gasto'; M = MODOS[modo]
    datos = cache[modo] || null
    raiz.style.setProperty('--mfa-acento', M.acento)
    raiz.style.setProperty('--mfa-texto-boton', M.textoBoton)
    raiz.querySelector('#mfa-tit').textContent = M.titulo
    inpDesc.placeholder = M.placeholder
    estado = { categoria: null, catManual: false, fecha: fechaLocal() }
    const pre = moneda() !== '€'
    raiz.querySelector('[data-mon-pre]').textContent = pre ? moneda() : ''
    raiz.querySelector('[data-mon-post]').textContent = pre ? '' : '€'
    inpImporte.value = ''; inpDesc.value = ''
    raiz.querySelector('[data-sug]').innerHTML = ''
    raiz.querySelector('[data-nueva]').hidden = true
    ponerFecha(estado.fecha)
    pintarCats(); pintarRecientes(); actualizarBoton()
    document.documentElement.style.overflow = 'hidden'
    clearTimeout(tCerrar); hoja.inert = false
    toastEl.classList.remove('mfa-ver')
    hoja.getBoundingClientRect()  // fija la posición de partida para que la animación se vea
    raiz.classList.add('mfa-abierto')
    // El foco en el mismo toque abre el teclado numérico en el móvil
    inpImporte.focus({ preventScroll: true })
    rellenar(relleno)
    const m0 = modo
    cargarDatos().then(() => {
      if (modo !== m0) return
      pintarCats(); pintarRecientes()
      if (relleno.descripcion || relleno.texto) { if (!estado.categoria) adivinarCat(inpDesc.value); sugerir() }
      // Desde una notificación del banco (?guardar=1): se guarda solo; si no se sabe la categoría, va a «Otros»
      if (relleno.guardar && relleno.fiable !== false && parseImporte(inpImporte.value) > 0) {
        if (!estado.categoria) elegirCat(modo === 'ingreso' ? '📦 Otro' : '📦 Otros', false)
        guardar()
      }
    })
  }

  // Abre ya relleno (Repetir en Movimientos, mensaje del banco, accesos directos)
  function rellenar(r) {
    // Lo que venga explícito manda; lo que falte se saca del mensaje del banco
    if (r.texto) { const leido = leerMensajeBanco(r.texto, r.titulo); for (const k in leido) if (r[k] == null) r[k] = leido[k] }
    if (r.monto > 0) inpImporte.value = importeTxt(+r.monto)
    if (r.descripcion) inpDesc.value = r.descripcion
    if (r.fecha && /^\d{4}-\d{2}-\d{2}$/.test(r.fecha) && r.fecha <= fechaLocal()) ponerFecha(r.fecha)
    if (r.categoria) elegirCat(r.categoria, true)
    actualizarBoton()
  }

  let tCerrar
  function cerrar() {
    raiz.classList.remove('mfa-abierto')
    document.documentElement.style.overflow = ''
    inpImporte.blur(); inpDesc.blur()
    // Fuera de la pantalla no debe recibir foco ni toques
    tCerrar = setTimeout(() => { hoja.inert = true }, 280)
  }

  async function cargarDatos() {
    const uid = window.currentUserId
    if (!uid || !window.dbClient) return
    const desde = new Date(); desde.setDate(desde.getDate() - 90)
    const m0 = modo, { tabla, desc, cat } = M
    const [{ data: filas }, { data: perfil }] = await Promise.all([
      window.dbClient.from(tabla).select(`${desc}, ${cat}, monto, fecha`).eq('usuario_id', uid)
        .gte('fecha', fechaLocal(desde)).order('fecha', { ascending: false }).limit(400),
      m0 === 'gasto' ? window.dbClient.from('perfil').select('categorias').eq('usuario_id', uid).limit(1) : { data: null },
    ])
    const propias = (perfil?.[0]?.categorias || '').split(',').map(c => c.trim()).filter(c => c && c !== '💼 Nómina')
    // Gastos: la lista del perfil manda (en Perfil se pueden quitar); sin lista propia, la de siempre
    const cats = m0 === 'ingreso' ? [...TIPOS_INGRESO] : [...new Set(propias.length ? propias : CATS_DEFAULT.split(','))]
    const freq = {}, porDesc = new Map(), recientes = []
    for (const f of filas || []) {
      const g = { descripcion: f[desc], categoria: f[cat], monto: f.monto }
      if (!g.categoria) continue
      if (m0 === 'ingreso' && !cats.includes(g.categoria)) cats.push(g.categoria)
      freq[g.categoria] = (freq[g.categoria] || 0) + 1
      const k = (g.descripcion || '').trim().toLowerCase()
      if (!k) continue
      if (!porDesc.has(k)) {
        porDesc.set(k, { descripcion: g.descripcion.trim(), categoria: g.categoria, monto: +g.monto, n: 0 })
        if (recientes.length < 8) recientes.push(porDesc.get(k))
      }
      porDesc.get(k).n++
    }
    if (m0 === 'gasto' && !cats.includes('📦 Otros')) cats.push('📦 Otros')
    if (m0 === 'gasto' && !propias.length) for (const c of Object.keys(freq)) if (!cats.includes(c)) cats.push(c)
    const top = [...cats].sort((a, b) => (freq[b] || 0) - (freq[a] || 0)).slice(0, TOP_CATS)
    cache[m0] = { cats, top, recientes, porDesc }
    if (modo === m0) datos = cache[m0]
  }

  function pintarCats(todas) {
    const cont = raiz.querySelector('[data-cats]')
    const pocas = modo === 'ingreso'
    const base = datos ? (todas || pocas ? datos.cats : datos.top) : (pocas ? TIPOS_INGRESO : CATS_DEFAULT.split(',').slice(0, TOP_CATS))
    const lista = [...base]
    if (estado.categoria && !lista.includes(estado.categoria)) lista.unshift(estado.categoria)
    cont.innerHTML = lista.map(c => `<button type="button" class="mfa-cat" data-cat="${esc(c)}" aria-pressed="${c === estado.categoria}"><span>${esc(emoji(c) || '•')}</span><span>${esc(sinEmoji(c))}</span></button>`).join('')
      + (!datos || pocas ? '' : todas
        ? `<button type="button" class="mfa-cat" data-nueva-cat><span>＋</span><span>Nueva</span></button>`
        : `<button type="button" class="mfa-cat" data-mas><span>⋯</span><span>Más</span></button>`)
    cont.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
      elegirCat(b.dataset.cat, true)
      if (!inpImporte.value) inpImporte.focus({ preventScroll: true })
    }))
    const mas = cont.querySelector('[data-mas]')
    if (mas) mas.addEventListener('click', () => pintarCats(true))
    const nueva = cont.querySelector('[data-nueva-cat]')
    if (nueva) nueva.addEventListener('click', abrirNuevaCat)
  }

  // ── Crear una categoría sin salir del apunte (se guarda en el perfil, como en Perfil) ──
  const EMOJIS = ['🏷️', '🍔', '☕', '🍺', '🐶', '👶', '🎁', '✈️', '🚌', '🚕', '💊', '💇', '🎮', '📚', '🎓', '🧹', '🔧', '🛋️', '💍', '⚽', '🎬', '🎵', '🏦', '💼']
  let emojiNueva = EMOJIS[0]
  function abrirNuevaCat() {
    const panel = raiz.querySelector('[data-nueva]')
    panel.hidden = false
    emojiNueva = EMOJIS[0]
    const fila = raiz.querySelector('[data-emojis]')
    fila.innerHTML = EMOJIS.map(e => `<button type="button" aria-pressed="${e === emojiNueva}" aria-label="${e}">${e}</button>`).join('')
    fila.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      emojiNueva = b.textContent
      fila.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
      raiz.querySelector('[data-nueva-nombre]').focus({ preventScroll: true })
    }))
    const inp = raiz.querySelector('[data-nueva-nombre]')
    inp.value = ''
    inp.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  async function guardarNuevaCat() {
    const nombre = raiz.querySelector('[data-nueva-nombre]').value.trim().replace(/,/g, ' ')
    if (!nombre) { raiz.querySelector('[data-nueva-nombre]').focus(); return }
    const cat = `${emojiNueva} ${nombre.charAt(0).toUpperCase()}${nombre.slice(1)}`
    if (datos.cats.some(c => sinEmoji(c).toLowerCase() === sinEmoji(cat).toLowerCase())) {
      elegirCat(datos.cats.find(c => sinEmoji(c).toLowerCase() === sinEmoji(cat).toLowerCase()), true)
      raiz.querySelector('[data-nueva]').hidden = true
      return
    }
    const uid = window.currentUserId
    const { data: filas } = await window.dbClient.from('perfil').select('id, categorias').eq('usuario_id', uid).limit(1)
    const fila = filas?.[0]
    // Mismo criterio que Perfil: si el usuario nunca personalizó, se parte de la lista por defecto
    const lista = (fila?.categorias || CATS_DEFAULT).split(',').map(c => c.trim()).filter(Boolean)
    lista.push(cat)
    const { error } = fila
      ? await window.dbClient.from('perfil').update({ categorias: lista.join(',') }).eq('id', fila.id)
      : await window.dbClient.from('perfil').insert({ usuario_id: uid, categorias: lista.join(',') })
    if (error) { aviso('No se pudo crear la categoría: ' + error.message); return }
    datos.cats.push(cat)
    raiz.querySelector('[data-nueva]').hidden = true
    elegirCat(cat, true)
    pintarCats(true)
    if (!inpImporte.value) inpImporte.focus({ preventScroll: true })
  }

  function elegirCat(cat, manual) {
    estado.categoria = cat
    if (manual) estado.catManual = true
    raiz.querySelectorAll('.mfa-cat[data-cat]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)))
    if (!raiz.querySelector(`.mfa-cat[data-cat="${CSS.escape(cat)}"]`)) pintarCats(true)
    actualizarBoton()
  }

  function pintarRecientes() {
    const bloque = raiz.querySelector('[data-bloque-rec]')
    const lista = datos?.recientes || []
    bloque.hidden = !lista.length
    raiz.querySelector('[data-recientes]').innerHTML = lista.map((r, i) =>
      `<button type="button" class="mfa-rec" data-i="${i}"><span class="mfa-e">${esc(emoji(r.categoria) || '•')}</span><span><b>${esc(r.descripcion)}</b><small>${fmt(r.monto)}</small></span></button>`).join('')
    raiz.querySelectorAll('.mfa-rec').forEach(b => b.addEventListener('click', () => usar(lista[+b.dataset.i], true)))
  }

  // Rellena con un gasto anterior; el importe queda listo para cambiarlo si hace falta
  function usar(r, conImporte) {
    inpDesc.value = r.descripcion
    elegirCat(r.categoria, true)
    if (conImporte) {
      inpImporte.value = importeTxt(r.monto)
      inpImporte.focus({ preventScroll: true }); inpImporte.select()
    }
    raiz.querySelector('[data-sug]').innerHTML = ''
    actualizarBoton()
  }

  function sugerir() {
    const cont = raiz.querySelector('[data-sug]')
    const q = inpDesc.value.trim().toLowerCase()
    if (!datos || q.length < 2) { cont.innerHTML = ''; return }
    const exacto = datos.porDesc.get(q)
    if (exacto && !estado.catManual) elegirCat(exacto.categoria, false)
    const coinciden = [...datos.porDesc.values()].filter(r => r.descripcion.toLowerCase().includes(q) && r.descripcion.toLowerCase() !== q)
      .sort((a, b) => b.n - a.n).slice(0, 3)
    cont.innerHTML = coinciden.map((r, i) => `<button type="button" class="mfa-chip" data-i="${i}">${esc(emoji(r.categoria))} ${esc(r.descripcion)}</button>`).join('')
    cont.querySelectorAll('button').forEach(b => b.addEventListener('click', () => usar(coinciden[+b.dataset.i], !inpImporte.value)))
  }

  function ponerFecha(f) {
    estado.fecha = f
    const hoy = fechaLocal(), ayer = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return fechaLocal(d) })()
    raiz.querySelector('[data-dia="0"]').setAttribute('aria-pressed', String(f === hoy))
    raiz.querySelector('[data-dia="1"]').setAttribute('aria-pressed', String(f === ayer))
    const otra = raiz.querySelector('[data-otra]'), esOtra = f !== hoy && f !== ayer
    otra.setAttribute('aria-pressed', String(esOtra))
    otra.textContent = esOtra ? '📅 ' + new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '📅 Otro día'
  }

  function ajustarAncho() { inpImporte.style.width = Math.max(1, inpImporte.value.length) + 'ch' }

  const listo = () => parseImporte(inpImporte.value) > 0 && !!estado.categoria
  function actualizarBoton() {
    ajustarAncho()
    btnGuardar.disabled = !listo() || guardando
    const n = parseImporte(inpImporte.value)
    btnGuardar.textContent = n > 0 ? `Guardar ${fmt(n)}` : (modo === 'ingreso' ? 'Guardar ingreso' : 'Guardar gasto')
  }

  async function guardar() {
    if (!listo() || guardando) return
    guardando = true; actualizarBoton()
    const tabla = M.tabla, borrado = M.borrado
    const fila = {
      fecha: estado.fecha,
      [M.desc]: inpDesc.value.trim() || sinEmoji(estado.categoria),
      [M.cat]: estado.categoria,
      monto: Math.round(parseImporte(inpImporte.value) * 100) / 100,
      usuario_id: window.currentUserId,
      origen: 'manual',
    }
    const { data, error } = await window.dbClient.from(tabla).insert([fila]).select('id')
    guardando = false
    if (error) { actualizarBoton(); aviso('No se pudo guardar: ' + error.message); return }
    if (navigator.vibrate) navigator.vibrate(12)
    cerrar()
    recargarPantalla()
    const id = data?.[0]?.id
    aviso(`${emoji(estado.categoria)} ${fmt(fila.monto)} guardado`, id ? async () => {
      await window.dbClient.from(tabla).delete().eq('id', id)
      recargarPantalla()
      aviso(borrado)
    } : null)
    delete cache[modo]; datos = null  // la próxima vez se recargan los recientes con este
  }

  function recargarPantalla() {
    const fn = RECARGAS.find(f => typeof window[f] === 'function')
    if (fn) window[fn]()
  }

  let tAviso
  function aviso(texto, deshacer) {
    montar()
    toastEl.querySelector('span').textContent = texto
    const b = toastEl.querySelector('button')
    b.hidden = !deshacer
    b.onclick = deshacer ? () => { toastEl.classList.remove('mfa-ver'); deshacer() } : null
    toastEl.classList.add('mfa-ver')
    clearTimeout(tAviso)
    tAviso = setTimeout(() => toastEl.classList.remove('mfa-ver'), deshacer ? 5000 : 2500)
  }

  // Aviso o SMS de cualquier banco → importe, comercio, fecha y si es gasto o ingreso (sin IA). Ejemplos:
  //   «Compra con tarjeta en MERCADONA por 23,45 EUR el 12/10» · «Pago con tarjeta: MERCADONA 23,45 €»
  //   «€23.45 at Mercadona» · «Bizum recibido de Ana: 20,00 €» · Google Wallet: título «Mercadona», texto «23,45 € con Visa»
  // fiable = se puede guardar sin preguntar (hay importe, parece una operación hecha y no es un código ni un rechazo).
  // Bancos y apps de pago: su nombre va en el título del aviso y no es el comercio
  const BANCOS = /^(?:banco\s+)?(?:santander|bbva|caixabank|caixa|la caixa|imagin|ing|sabadell|bankinter|abanca|unicaja|kutxabank|laboral kutxa|ibercaja|openbank|cajamar|caja rural|cajasur|evo|bnext|revolut|n26|wise|paypal|vivid|myinvestor|pibank|targobank|wizink|deutsche bank|google(?: wallet| pay)?|wallet|samsung(?: pay| wallet)?|apple pay|bizum|mi banco|banca m[oó]vil)\b/i
  const NUM = String.raw`\d{1,3}(?:\.\d{3})+,\d{1,2}|\d{1,3}(?:,\d{3})+\.\d{1,2}|\d+[.,]\d{1,2}|\d+`
  const leerNum = v => /^\d{1,3}(?:,\d{3})+\.\d{1,2}$/.test(v) ? parseFloat(v.replace(/,/g, '')) : parseImporte(v)
  const bonito = v => v.replace(/[*_]+/g, ' ').replace(/\s+\d{4,}\b/g, '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/(^|[\s'&.-])\S/g, c => c.toUpperCase())
  const LETRAS = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ'
  function leerMensajeBanco(txt, titulo = '') {
    const r = {}
    const t = String(txt || '').replace(/\s+/g, ' ')
    const conImporte = v => v.match(new RegExp(`(${NUM})\\s*(?:€|eur(?:os)?\\b)`, 'i')) || v.match(new RegExp(`(?:€|eur)\\s*(${NUM})`, 'i'))
    const imp = conImporte(t) || conImporte(String(titulo || ''))
    if (imp) r.monto = leerNum(imp[1])

    // Comercio o persona, de lo más claro a lo menos
    const fin = String.raw`(?=\s+(?:el|por|con|a las|de|del|tarjeta|card|on|for|ref)\b|\s*[,.;:(]|\s+[−-]?\d|\s*$)`
    let d
    if ((d = t.match(new RegExp(`bizum[^.]*?\\b(?:de|from)\\s+([${LETRAS}]+(?:\\s+(?!(?:por|de|del|el|la|con|en|a|of|for|on)\\b)[${LETRAS}]+)?)`, 'i'))) && /recib|de\s/i.test(d[0])) r.descripcion = 'Bizum de ' + bonito(d[1])
    else if ((d = t.match(new RegExp(`bizum[^.]*?\\b(?:a|to)\\s+([${LETRAS}]+(?:\\s+(?!(?:por|de|del|el|la|con|en|a|of|for|on)\\b)[${LETRAS}]+)?)`, 'i')))) r.descripcion = 'Bizum a ' + bonito(d[1])
    else if ((d = t.match(new RegExp(`\\b(?:en|at|in)\\s+(?!(?:tu|su|tus|sus|la|el|cuenta|el cajero)\\b)([${LETRAS}0-9&'*.\\- ]{2,40}?)${fin}`, 'i')))) r.descripcion = bonito(d[1])
    else if ((d = t.match(new RegExp(`(?:compra|pago|cargo|purchase|payment)[^:]{0,30}:\\s*([${LETRAS}0-9&'*.\\- ]{2,40}?)\\s+[−-]?(?:€\\s*)?\\d`, 'i')))) r.descripcion = bonito(d[1])
    else if ((d = t.match(new RegExp(`transferencia[^.]*?\\b(?:de|a)\\s+([${LETRAS}]+(?:\\s+[${LETRAS}]+){0,2})`, 'i')))) r.descripcion = 'Transferencia ' + bonito(d[1])
    else if (/cajero|reintegro|retirada/i.test(t)) r.descripcion = 'Cajero'
    // Sin comercio en el texto: el título del aviso, si no es el nombre del banco (Google Wallet pone ahí el comercio)
    const tit = String(titulo || '').trim()
    if (!r.descripcion && tit && tit.length <= 40 && !BANCOS.test(tit) && new RegExp(`[${LETRAS}]{2}`).test(tit) && !/\d+[.,]\d{2}/.test(tit)) r.descripcion = bonito(tit)

    // Fecha (que no sea parte de un importe: «1.10 €»)
    const f = t.match(/\b(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?\b(?!\s*(?:€|eur))/i)
    if (f && +f[2] >= 1 && +f[2] <= 12 && +f[1] >= 1 && +f[1] <= 31) {
      const y = f[3] ? (f[3].length === 2 ? '20' + f[3] : f[3]) : new Date().getFullYear()
      r.fecha = `${y}-${f[2].padStart(2, '0')}-${f[1].padStart(2, '0')}`
    }

    // ¿Entra o sale dinero?
    r.tipo = /recibid|has recibido|te ha[n]? (?:enviado|pagado|devuelto|ingresado)|ingreso|abono|n[oó]mina|devoluci[oó]n|reembolso|received|refund/i.test(t)
      && !/has enviado|enviado a|has pagado|compra con|pago con/i.test(t) ? 'ingreso' : 'gasto'

    // ¿Se puede guardar solo?
    const operacion = /compra|pago|pagad|pagaste|cargo|adeudo|retirada|reintegro|cajero|bizum|transferencia|recibo|domiciliaci|cobro|ingreso|recibid|abono|devoluci|reembolso|gastado|spent|paid|payment|purchase|tarjeta|visa|mastercard|card/i.test(t)
    const noEs = /c[oó]digo|clave|contrase[ñn]a|\botp\b|verifica|rechazad|denegad|cancelad|anulad|fallid|no se ha podido|no autorizad|autoriza (?:la|el|esta)|pendiente de autoriz|declined|saldo (?:disponible|actual) es|tu saldo es|oferta|promoci/i.test(t)
    r.fiable = r.monto > 0 && !noEs && (operacion || !!(r.descripcion && tit))
    return r
  }

  // «Mercadona Alameda» → la categoría que tuvo «Mercadona» la última vez
  function adivinarCat(desc) {
    const palabra = String(desc || '').toLowerCase().split(' ')[0]
    const previo = palabra && datos && [...datos.porDesc.values()].find(p => p.descripcion.toLowerCase().includes(palabra))
    if (previo) elegirCat(previo.categoria, false)
  }

  // ── Dictar un gasto: el móvil pasa la voz a texto (gratis, sin IA) y aquí se saca el importe y el concepto ──
  const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition
  const UNIDADES = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
    dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
    veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
    cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900, mil: 1000 }
  const sinTilde = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  // Números dichos con palabras → cifras, cada número por separado: «treinta y cinco» → «35», pero
  // «doce cincuenta» → «12 50» y «dos cincuenta» → «2 50» (antes se sumaban: 62 y 52)
  function cifras(txt) {
    const palabras = sinTilde(txt).split(/\s+/), fuera = []
    let total = 0, parcial = 0, abierto = false, conMil = false
    const cerrar = () => { if (abierto) fuera.push(String(total + parcial)); total = 0; parcial = 0; abierto = false; conMil = false }
    for (let i = 0; i < palabras.length; i++) {
      const cruda = palabras[i], w = cruda.replace(/[.,;:!?¿¡]+$/, ''), v = UNIDADES[w]
      if (v === undefined) {
        // «y» solo une decenas con unidades: «treinta y cinco»
        const sig = UNIDADES[(palabras[i + 1] || '').replace(/[.,;:!?¿¡]+$/, '')]
        if (w === 'y' && abierto && parcial % 100 >= 30 && parcial % 10 === 0 && sig >= 1 && sig <= 9) continue
        cerrar(); fuera.push(cruda); continue
      }
      const resto = parcial % 100
      const cabe = v === 1000 ? !conMil
        : v >= 100 ? parcial === 0
        : v >= 10 ? resto === 0
        : resto === 0 || (resto >= 30 && resto % 10 === 0)
      if (abierto && !cabe) cerrar()
      abierto = true
      if (v === 1000) { total = (parcial || 1) * 1000; parcial = 0; conMil = true } else parcial += v
      if (cruda !== w) { cerrar(); fuera.push(cruda.slice(w.length)) }
    }
    cerrar()
    return fuera.join(' ').replace(/\s+([.,;:!?])/g, '$1')
  }
  // El importe dicho, con sus céntimos, de todas las formas en que se dice (texto ya con cifras):
  // «12,50» · «12 con 50» · «12 euros con 50 céntimos» · «12 euros y 50» · «12 euros 50» · «12 50» · «12 coma 5» · «90 céntimos»
  function importeDicho(t) {
    const EUR = '(?:euros?|eur|€)', CENT = '(?:centimos?|cts?|centavos?)'
    const centimos = c => (c.length === 1 ? '0' + c : c)   // «con cinco» son 5 céntimos: ,05
    t = t.replace(/\b(\d{1,3})((?:\.\d{3})+)(?=,\d|\b)/g, (m, a, b) => a + b.replace(/\./g, ''))   // 1.250,75 → 1250,75
    let m
    if ((m = t.match(new RegExp(`(\\d+)\\s*${EUR}?\\s*coma\\s*(\\d{1,2})\\b`)))) return [parseFloat(m[1] + '.' + m[2]), t.replace(m[0], ' ')]
    if ((m = t.match(new RegExp(`(\\d+)\\s*${EUR}?\\s*con\\s*(\\d{1,2})\\b(?:\\s*${CENT})?`)))) return [parseFloat(m[1] + '.' + centimos(m[2])), t.replace(m[0], ' ')]
    if ((m = t.match(new RegExp(`(\\d+)\\s*${EUR}\\s*(?:y\\s*)?(\\d{1,2})\\b(?:\\s*${CENT})?(?![.,]?\\d)`)))) return [parseFloat(m[1] + '.' + centimos(m[2])), t.replace(m[0], ' ')]
    if ((m = t.match(new RegExp(`(\\d+)\\s*y\\s*(\\d{1,2})\\s*${CENT}`)))) return [parseFloat(m[1] + '.' + centimos(m[2])), t.replace(m[0], ' ')]
    if ((m = t.match(new RegExp(`(\\d+)[.,](\\d{1,2})\\b(?!\\d)`)))) return [parseFloat(m[1] + '.' + m[2]), t.replace(m[0], ' ')]
    if ((m = t.match(new RegExp(`\\b(\\d{1,2})\\s*${CENT}`)))) return [parseFloat('0.' + centimos(m[1])), t.replace(m[0], ' ')]
    // Dos números seguidos: «doce cincuenta» → 12,50 (el segundo, de dos cifras)
    if ((m = t.match(/\b(\d+)\s+(\d{2})\b(?![.,]?\d)/))) return [parseFloat(m[1] + '.' + m[2]), t.replace(m[0], ' ')]
    if ((m = t.match(/(\d+)/))) return [parseFloat(m[1]), t.replace(m[0], ' ')]
    return [null, t]
  }
  const PALABRAS_VACIAS = /\b(?:he|gaste|gastado|gastao|pague|pagado|compre|comprado|en|el|la|los|las|de|del|un|una|por|para|euros?|eur|€|hoy|ayer|me|ha|costado|salio|son|fueron|y|con|al|pagaron|han|ingresaron|cobre|cobrado|recibi)\b/g
  const PISTAS = [[/mercadona|carrefour|lidl|aldi|\bdia\b|supermercado|super\b|compra/, 'supermercado'], [/gasolin|repsol|cepsa|galp|diesel|combustible/, 'gasolina'],
    [/farmacia|medic|dentista|medico/, 'salud'], [/bar\b|restaurante|cena|comida fuera|cerveza|cafe|copas|kebab|pizza/, 'salidas'], [/ropa|zapatos|zara|primark|shein/, 'ropa'],
    [/luz\b|endesa|iberdrola/, 'luz'], [/agua\b/, 'agua'], [/alquiler/, 'alquiler'], [/taxi|uber|cabify|parking|aparcamiento|taller|itv/, 'vehiculo']]
  const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']
  const MESES_VOZ = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  // «ayer», «el lunes», «el 3», «el día 3», «3 de noviembre» → AAAA-MM-DD (nunca en el futuro). Devuelve [fecha, texto sin ella]
  function fechaDicha(t) {
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0)
    const dia = n => { const d = new Date(hoy); d.setDate(d.getDate() - n); return fechaLocal(d) }
    let m
    if ((m = t.match(/\b(?:antes de ayer|anteayer)\b/))) return [dia(2), t.replace(m[0], ' ')]
    if ((m = t.match(/\bayer\b/))) return [dia(1), t.replace(m[0], ' ')]
    if ((m = t.match(/\bhoy\b/))) return [dia(0), t.replace(m[0], ' ')]
    if ((m = t.match(new RegExp(`\\b(?:el\\s+)?(?:pasado\\s+)?(${DIAS_SEMANA.join('|')})(?:\\s+pasado)?\\b`)))) {
      const atras = (hoy.getDay() - DIAS_SEMANA.indexOf(m[1]) + 7) % 7
      return [dia(atras), t.replace(m[0], ' ')]
    }
    if ((m = t.match(new RegExp(`\\b(?:el\\s+)?(?:dia\\s+)?(\\d{1,2})\\s+de\\s+(${MESES_VOZ.join('|')})\\b`))) || (m = t.match(/\b(?:el\s+dia|el|dia)\s+(\d{1,2})\b(?!\s*(?:euros?|€|con|coma|[.,]\d))/))) {
      const d = +m[1], mes = m[2] ? MESES_VOZ.indexOf(m[2]) : hoy.getMonth()
      if (d < 1 || d > 31) return [null, t]
      let f = new Date(hoy.getFullYear(), mes, d, 12)
      if (f > hoy) f = m[2] ? new Date(hoy.getFullYear() - 1, mes, d, 12) : new Date(hoy.getFullYear(), mes - 1, d, 12)
      return [fechaLocal(f), t.replace(m[0], ' ')]
    }
    return [null, t]
  }
  function leerVoz(txt) {
    const [fecha, sinFecha] = fechaDicha(cifras(String(txt || '')))
    const t = sinFecha
    const r = {}
    if (fecha) r.fecha = fecha
    const [monto] = importeDicho(t)
    if (monto !== null && !isNaN(monto)) r.monto = monto
    // El concepto, con sus tildes: lo dicho sin cifras ni palabras de relleno
    const resto = String(txt || '').split(/\s+/).filter(w => {
      const b = sinTilde(w).replace(/[.,;:!?¿¡]/g, '')
      return b && !/^\d/.test(b) && !UNIDADES[b] && !/^(?:y|con|coma|dia|pasado|anteayer|antes|centimos?|cts?|centavos?|€)$/.test(b) && !DIAS_SEMANA.includes(b) && !MESES_VOZ.includes(b) && b.replace(PALABRAS_VACIAS, '').trim() !== ''
    }).join(' ').replace(/[.,;:!?¿¡]+$/, '').trim()
    if (resto) r.descripcion = bonito(resto)
    r.tipo = /\b(?:cobre|cobrado|me pagaron|me han pagado|recibi|ingreso|nomina|me ingresaron)\b/.test(t) ? 'ingreso' : 'gasto'
    const pista = PISTAS.find(([re]) => re.test(t))
    if (pista) r.pista = pista[1]
    return r
  }

  // Junta los trozos que oye el móvil. En Android cada trozo suele repetir lo anterior («Mercadona»,
  // «Mercadona cuarenta», «Mercadona cuarenta y cinco»…): si uno empieza por lo ya oído lo sustituye,
  // si ya estaba dentro no se añade; si no, se añade detrás (iPhone y ordenador mandan trozos nuevos)
  const clave = s => sinTilde(s).replace(/[.,;:!?¿¡]/g, '').replace(/\s+/g, ' ').trim()
  function unirVoz(trozos) {
    let todo = ''
    for (const t of trozos) {
      const k = clave(t), kt = clave(todo)
      if (!k) continue
      if (!kt || k.startsWith(kt)) todo = String(t).trim()
      else if (!kt.endsWith(k) && !kt.includes(k)) todo = todo + ' ' + String(t).trim()
    }
    return todo
  }

  // Escucha hasta que se vuelve a tocar el micrófono (si el móvil corta por un silencio, sigue)
  let oyendo = null
  function dictar() {
    const boton = raiz.querySelector('.mfa-voz'), oido = raiz.querySelector('.mfa-oido')
    if (oyendo) { oyendo.seguir = false; oyendo.rec.stop(); return }
    const estadoVoz = oyendo = { seguir: true, dicho: '', rec: null }
    const empezar = () => {
      const rec = estadoVoz.rec = new Reconocedor()
      rec.lang = window.MF_IDIOMA === 'en' ? 'en-GB' : 'es-ES'
      rec.continuous = true
      rec.interimResults = true
      let parte = ''
      rec.onresult = e => {
        parte = unirVoz([...e.results].map(x => x[0].transcript))
        oido.textContent = unirVoz([estadoVoz.dicho, parte])
      }
      rec.onerror = e => {
        if (e.error === 'no-speech' || e.error === 'aborted') return
        estadoVoz.seguir = false
        aviso(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Permite el micrófono para dictar' : 'No se pudo dictar. Inténtalo de nuevo')
      }
      rec.onend = () => {
        estadoVoz.dicho = unirVoz([estadoVoz.dicho, parte])
        if (estadoVoz.seguir && raiz.classList.contains('mfa-abierto')) { try { empezar(); return } catch { /* sigue abajo */ } }
        terminar()
      }
      rec.start()
    }
    const terminar = () => {
      oyendo = null
      boton.classList.remove('mfa-oyendo'); boton.setAttribute('aria-label', 'Dictar el gasto')
      oido.textContent = ''
      const dicho = estadoVoz.dicho
      if (!dicho) return
      const r = leerVoz(dicho)
      if (!r.monto && !r.descripcion) { aviso('No entendí el importe. Prueba: «25 euros Mercadona»'); return }
      // «Me pagaron la nómina, 1300»: se abre como ingreso
      if (r.tipo !== modo && MODOS[r.tipo]) { abrir(r.tipo, { monto: r.monto, descripcion: r.descripcion, fecha: r.fecha }); return }
      if (r.monto) inpImporte.value = importeTxt(r.monto)
      if (r.descripcion) inpDesc.value = r.descripcion
      if (r.fecha && r.fecha <= fechaLocal()) ponerFecha(r.fecha)
      // Categoría: la que tuvo ese concepto otras veces; si no, la que encaja con lo dicho
      adivinarCat(r.descripcion)
      if (!estado.categoria && r.pista && datos) {
        const c = datos.cats.find(x => sinTilde(sinEmoji(x)).includes(r.pista))
        if (c) elegirCat(c, false)
      }
      sugerir(); actualizarBoton()
    }
    boton.classList.add('mfa-oyendo'); boton.setAttribute('aria-label', 'Terminar de dictar')
    oido.textContent = 'Te escucho… toca el micrófono para terminar'
    try { empezar() } catch { estadoVoz.seguir = false; terminar() }
  }

  async function pegarDelBanco() {
    let txt = ''
    try { txt = await navigator.clipboard.readText() } catch { /* sin permiso */ }
    if (!txt) { aviso('Copia el mensaje o la notificación del banco y vuelve a pulsar'); return }
    const r = leerMensajeBanco(txt)
    if (!r.monto && !r.descripcion) { aviso('No encontré un importe en el texto copiado'); return }
    if (r.monto) inpImporte.value = importeTxt(r.monto)
    if (r.fecha && r.fecha <= fechaLocal()) ponerFecha(r.fecha)
    if (r.descripcion) {
      inpDesc.value = r.descripcion
      adivinarCat(r.descripcion)
      sugerir()
    }
    actualizarBoton()
  }

  // Avisos del banco que trae la app de Android ([{ t: título, x: texto, f: milisegundos }]): se apuntan todos de golpe.
  // Solo los fiables (importe claro, ni códigos ni rechazos); la categoría, la de la última vez con ese comercio;
  // no repite uno que ya esté apuntado ese día con el mismo importe y comercio. Un aviso con «Deshacer».
  async function guardarAvisos(avisos) {
    const uid = window.currentUserId
    if (!uid || !avisos.length) return 0
    const db = window.dbClient
    const previos = {}
    for (const tipo of ['gasto', 'ingreso']) {
      const m = MODOS[tipo]
      const { data } = await db.from(m.tabla).select(`fecha, monto, ${m.desc}, ${m.cat}`).eq('usuario_id', uid).order('fecha', { ascending: false }).limit(400)
      previos[tipo] = (data || []).map(r => ({ fecha: r.fecha, monto: +r.monto, desc: String(r[m.desc] || ''), cat: r[m.cat] }))
    }
    const nuevas = { gasto: [], ingreso: [] }
    for (const a of avisos) {
      const r = leerMensajeBanco(String(a.x || ''), String(a.t || ''))
      if (!r.fiable) continue
      const tipo = r.tipo === 'ingreso' ? 'ingreso' : 'gasto', m = MODOS[tipo]
      const fecha = r.fecha && r.fecha <= fechaLocal() ? r.fecha : fechaLocal(a.f ? new Date(a.f) : new Date())
      const desc = r.descripcion || (tipo === 'ingreso' ? 'Ingreso' : 'Gasto')
      const lista = previos[tipo].concat(nuevas[tipo].map(f => ({ fecha: f.fecha, monto: f.monto, desc: f[m.desc] })))
      if (lista.some(p => p.fecha === fecha && Math.abs(p.monto - r.monto) < .005 && p.desc.toLowerCase() === desc.toLowerCase())) continue
      const palabra = desc.toLowerCase().split(' ')[0]
      const parecido = palabra.length > 2 && previos[tipo].find(p => p.cat && p.desc.toLowerCase().includes(palabra))
      nuevas[tipo].push({ fecha, [m.desc]: desc, [m.cat]: parecido ? parecido.cat : (tipo === 'ingreso' ? '📦 Otro' : '📦 Otros'), monto: Math.round(r.monto * 100) / 100, usuario_id: uid, origen: 'manual' })
    }
    const guardados = []
    for (const tipo of ['gasto', 'ingreso']) {
      if (!nuevas[tipo].length) continue
      const { data, error } = await db.from(MODOS[tipo].tabla).insert(nuevas[tipo]).select('id')
      if (error) { aviso('No se pudieron apuntar los avisos del banco: ' + error.message); continue }
      guardados.push({ tabla: MODOS[tipo].tabla, ids: (data || []).map(d => d.id), n: nuevas[tipo].length })
    }
    const total = guardados.reduce((s, g) => s + g.n, 0)
    if (!total) return 0
    delete cache.gasto; delete cache.ingreso; datos = null
    recargarPantalla()
    aviso(total === 1 ? '🔔 1 movimiento de tus avisos apuntado' : `🔔 ${total} movimientos de tus avisos apuntados`, async () => {
      for (const g of guardados) if (g.ids.length) await db.from(g.tabla).delete().in('id', g.ids)
      recargarPantalla()
      aviso(total === 1 ? 'Movimiento eliminado' : 'Movimientos eliminados')
    })
    return total
  }

  window.mfApunte = { abrir, leerMensajeBanco, guardarAvisos, leerVoz, unirVoz }
})()

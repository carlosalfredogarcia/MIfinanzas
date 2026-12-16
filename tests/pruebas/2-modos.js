// Vistas internas: los modos de Estadísticas y los 4 pasos de Metas
const { completo, vacio } = require('../datos')

module.exports = [
  {
    nombre: 'estadísticas: con más de 1.000 movimientos no se pierde ninguno',
    async prueba(t) {
      const d = completo()
      // 1.200 cafés antiguos: los meses recientes quedaban fuera del límite de 1.000 filas de Supabase
      for (let i = 0; i < 1200; i++) d.gastos.push({ id: 90000 + i, fecha: '2025-06-0' + (1 + i % 9), descripcion: 'Café', categoria: '☕ Café', monto: 1, usuario_id: 'u1' })
      const pg = await t.abrir('mifinanza-estadisticas-v2.html', { datos: d })
      t.contiene(await pg.$eval('.hero', e => e.innerText), 'Octubre 2026')
      t.contiene(await pg.$eval('#cats-wrap', e => e.innerText), 'Alquiler')
      await pg.click('#tab-anio'); await pg.waitForTimeout(1000)
      await pg.click('.cats-mas'); await pg.waitForTimeout(300)
      const texto = await pg.$eval('#cats-wrap', e => e.innerText)
      t.ok(/Café\s+1\.200/.test(texto), 'Faltan los 1.200 cafés: ' + texto.slice(0, 200))
      t.contiene(await pg.$eval('.cats-mas', e => e.textContent), 'Ver menos')
      t.sinErrores(pg)
      await pg.context().close()
    },
  },
  {
    nombre: 'estadísticas: por mes, año completo y período',
    async prueba(t) {
      const pg = await t.abrir('mifinanza-estadisticas-v2.html', { datos: completo() })
      await pg.click('#tab-anio'); await pg.waitForTimeout(1200)
      t.foto('estadisticas-anio', await t.textoVisible(pg))
      await pg.click('#tab-periodo'); await pg.waitForTimeout(500)
      for (const m of ['Ago', 'Sep', 'Oct']) { await pg.click(`.mes-sel-chip:has-text("${m}")`); await pg.waitForTimeout(400) }
      await pg.waitForTimeout(600)
      t.foto('estadisticas-periodo', await t.textoVisible(pg))
      t.sinErrores(pg)
      await pg.context().close()
    },
  },
  {
    nombre: 'metas: los 3 pasos',
    async prueba(t) {
      const pg = await t.abrir('mifinanza-metas.html', { datos: completo(), espera: 2500 })
      for (const n of [2, 3, 4]) {
        await pg.evaluate(n => irPaso(n), n); await pg.waitForTimeout(500)
        t.foto('metas-paso' + n, await t.textoVisible(pg))
      }
      t.sinErrores(pg)
      await pg.context().close()
    },
  },
  {
    nombre: 'metas: seguimiento, cubrir lo pasado con otra categoría que eliges tú',
    async prueba(t) {
      const pg = await t.abrir('mifinanza-metas.html', { datos: completo(), espera: 2500 })
      await pg.evaluate(() => irPaso(4)); await pg.waitForTimeout(600)
      const pasadas = () => pg.$$eval('.sc-pasada', e => e.length)
      const antes = await pasadas()
      t.ok(antes > 0, 'No hay categorías pasadas en los datos de prueba')
      // Ya no hay «Cubrir con lo que sobra» ni «Cubrir todo»: solo elegir uno mismo
      t.ok(!(await pg.$('.sc-aviso-pasadas')), 'Sigue «Cubrir todo»')
      t.igual(await pg.$$eval('.sc-pasada .sc-cubrir button', bs => [...new Set(bs.map(b => b.textContent))]), ['Cubrir el gasto con otra categoría', 'Planificar esta categoría'])
      // «Planificar esta categoría» abre el plan justo en ella
      const pasada1 = await pg.$eval('.sc-pasada .sc-lista-label', e => e.textContent)
      await pg.click('.sc-pasada .sc-planificar-btn'); await pg.waitForTimeout(500)
      t.ok(pasada1.includes(await pg.$eval('.pg-cuerpo .pg-nom', e => e.textContent)), 'No abre el plan en la categoría pasada')
      await pg.click('.pg-x'); await pg.waitForTimeout(300)
      // Pasadas aparte en rojo, «te quedan» junto a las que tienen saldo, y qué hace cada botón
      t.ok(await pg.isVisible('.sc-card-pasadas'), 'Las pasadas no van aparte')
      t.ok(await pg.isVisible('.sc-bloque-margen .seg-hero + .sc-card-margen'), '«Te quedan» no va con las de saldo')
      t.contiene(await pg.$eval('.sc-cubrir-explica', e => e.textContent), 'le subes lo que le dejas al mes')
      // Ver gastos abre los movimientos de la categoría
      await pg.click('.sc-card-margen .sc-ver'); await pg.waitForTimeout(400)
      t.ok(await pg.$eval('.sc-card-margen .sc-det-panel', e => e.dataset.open === '1'), 'Ver gastos no abre')
      // Elegir yo: «Aquí» lo pone todo en una categoría con saldo y, al confirmar, deja de estar pasada (sin céntimos colgando)
      const nombre = await pg.$eval('.sc-pasada .sc-lista-label', e => e.textContent)
      await pg.click('.sc-pasada .sc-cubrir-btn'); await pg.waitForTimeout(400)
      t.contiene(await pg.$eval('.rdist-explica', e => e.textContent), 'Repartir el exceso')
      t.ok(await pg.$eval('#rdist-confirmar', b => b.disabled), 'Se puede confirmar sin repartir nada')
      t.ok(await pg.$('.rdist-dest-row.rdist-late'), 'Las categorías con saldo no laten')
      // «Aquí» en cada una hasta colocarlo todo (cada una pone lo que falta, sin pasar de su saldo)
      const nTodo = await pg.locator('.rdist-todo').count()
      for (let k = 0; k < nTodo; k++) { await pg.locator('.rdist-todo').nth(k).click(); await pg.waitForTimeout(60) }
      await pg.click('#rdist-confirmar'); await pg.waitForTimeout(200)
      await pg.evaluate(() => ejecutarConfirmRedistrib()); await pg.waitForTimeout(700)
      t.ok(!(await pg.$$eval('.sc-pasada .sc-lista-label', (es, n) => es.some(e => e.textContent === n), nombre)), nombre + ' sigue pasada tras repartirlo')
      t.sinErrores(pg)
      await pg.context().close()
    },
  },
  {
    nombre: 'metas: tu plan con ingresos y plan categoría por categoría',
    async prueba(t) {
      const pg = await t.abrir('mifinanza-metas.html', { datos: completo(), espera: 2500 })
      // El antiguo paso «Tu dinero» lleva a «Tu plan», con el veredicto y los ingresos
      await pg.evaluate(() => irPaso(1)); await pg.waitForTimeout(500)
      t.ok(await pg.isVisible('#paso-2 #real-veredicto'), 'El resumen no está en Tu plan')
      for (const sel of ['#p-ingresos-total', '#gastos-lista-plan', '#medidor', '#tipos-ahorro', '#propuesta', '#disponible-card'])
        t.ok(!(await pg.isVisible(sel)), sel + ' sigue a la vista en Tu plan')
      // Lo que entra se cambia con el lápiz del banner, y el disponible se recalcula
      const disp = () => pg.$eval('.v-saldo', b => b.textContent)
      const dispAntes = await disp()
      await pg.click('.v-editar'); await pg.waitForTimeout(200)
      t.ok(await pg.isVisible('.v-ing-inp'), 'El lápiz no abre el campo de lo que entra')
      await pg.fill('.v-ing-inp', '5000'); await pg.press('.v-ing-inp', 'Enter'); await pg.waitForTimeout(300)
      t.igual(await pg.inputValue('#p-ingresos-total'), '5000')
      t.contiene(await pg.$eval('.v-ing', e => e.textContent), '5.000')
      t.ok((await disp()) !== dispAntes, 'El disponible no cambia con lo que entra')
      // Se guarda de verdad (antes se perdía al refrescar) y se puede restablecer
      await pg.waitForTimeout(600)
      const guardado = await pg.evaluate(() => (window.__UPS__ || []).filter(u => u.table === 'user_budget_mode').pop())
      t.igual(guardado && guardado.v.ingresos_override, 5000)
      t.contiene(await pg.$eval('.v-fila-ing', e => e.textContent), 'Ingreso')
      t.ok(await pg.isVisible('.v-reset'), 'No sale Restablecer')
      await pg.click('.v-reset'); await pg.waitForTimeout(300)
      t.igual(await pg.evaluate(() => (window.__UPS__ || []).filter(u => u.table === 'user_budget_mode').pop().v.ingresos_override), null)
      t.ok(!(await pg.isVisible('.v-reset')), 'Restablecer sigue a la vista')
      t.igual(await pg.inputValue('#p-ingresos-total'), '1380.00')
      await pg.click('.v-editar'); await pg.fill('.v-ing-inp', '5000'); await pg.press('.v-ing-inp', 'Enter'); await pg.waitForTimeout(300)
      const pct = () => pg.$eval('.pg-plan', b => parseInt(b.textContent.replace(/\D/g, '')))
      await pg.click('.btn-plan-guiado'); await pg.waitForTimeout(500)
      // Lo primero: cuánto quieres ahorrar (con lo que entra, 5.000)
      // Se abre directamente en las categorías; el objetivo de ahorro queda en segundo plano («← Objetivo de ahorro»)
      t.contiene(await pg.$eval('.pg-cuenta', e => e.textContent), '1 de ')
      t.contiene(await pg.$eval('.pg-ant', e => e.textContent), 'Objetivo de ahorro')
      await pg.click('.pg-ant'); await pg.waitForTimeout(400)
      t.igual(await pg.$eval('.pg-cuenta', e => e.textContent), 'Tu ahorro')
      t.contiene(await pg.$eval('.pg-ahorro .pg-nom', e => e.textContent), '¿Cuánto quieres ahorrar')
      await pg.click('.pg-a-op[data-op="15"]'); await pg.waitForTimeout(200)
      t.contiene(await pg.$eval('.pg-a-nota', e => e.textContent), '750')
      // A tu medida: en € se convierte a %
      await pg.click('.pg-a-op[data-op="medida"]'); await pg.waitForTimeout(200)
      await pg.fill('.pg-a-eur', '1000'); await pg.waitForTimeout(200)
      t.igual(await pg.inputValue('.pg-a-pct'), '20')
      t.contiene(await pg.$eval('.pg-sig', e => e.textContent), 'categoría por categoría')
      await pg.click('.pg-sig'); await pg.waitForTimeout(500)
      t.contiene(await pg.$eval('.pg-cuenta', e => e.textContent), '1 de ')
      t.contiene(await pg.$eval('.pg-obj', e => e.textContent), 'objetivo de ahorro')
      // 20 % de 5.000: el medidor lo dice en dinero, sin porcentajes
      t.contiene(await pg.$eval('.pg-med-meta', e => e.textContent), 'Para ahorrar 1.000')
      t.ok(!(await pg.$eval('.pg-med-meta', e => e.textContent)).includes('%'), 'El medidor sigue hablando en %')
      t.contiene(await pg.$eval('.pg-hoy', e => e.textContent), '€')
      const nombre1 = await pg.$eval('.pg-cuerpo .pg-nom', e => e.textContent), antes = await pct()
      // Plan y seguimiento en la misma pantalla: sin atajos ni Necesario/Opcional; gastado y disponible de la categoría
      t.ok(!(await pg.isVisible('.pg-chips')) && !(await pg.isVisible('.pg-tipo')), 'Siguen los atajos o Necesario/Opcional')
      t.contiene(await pg.$eval('.pg-resumen', e => e.textContent), 'Disponible este mes')
      t.contiene(await pg.$eval('.pg-seg', e => e.textContent), 'Gastado este mes')
      t.contiene(await pg.$eval('.pg-seg', e => e.textContent), 'Disponible')
      // Si la meta queda por debajo de lo gastado: en rojo, con «Subir la meta» y «Cubrir con otra categoría»
      await pg.fill('.pg-inp', '400'); await pg.waitForTimeout(300)
      t.ok(await pct() < antes, 'Bajar la categoría no baja el % de gastos')
      t.contiene(await pg.$eval('.pg-seg-caja.neg', e => e.textContent), 'Te has pasado')
      t.ok(await pg.isVisible('.pg-seg-cubrir'), 'No sale «Cubrir con otra categoría»')
      await pg.click('.pg-seg-ver'); await pg.waitForTimeout(200)
      t.ok(await pg.isVisible('.pg-seg-movs'), 'Ver gastos no abre')
      await pg.click('.pg-seg-subir'); await pg.waitForTimeout(300)
      t.igual(await pg.inputValue('.pg-inp'), '418')
      t.ok(!(await pg.$('.pg-seg-caja.neg')), 'Sigue pasada tras subir la meta')
      await pg.fill('.pg-inp', '400'); await pg.waitForTimeout(300)
      t.contiene(await pg.$eval('.pg-gastos', e => e.textContent), 'Tu plan')
      t.contiene(await pg.$eval('.pg-med-meta', e => e.textContent), 'no pueden pasar de')
      t.ok(await pg.$eval('.pg-plan', e => e.classList.contains('late')), 'La cifra del plan no late al cambiar')
      // El objetivo se cambia tocándolo
      await pg.click('.pg-obj'); await pg.waitForTimeout(200)
      await pg.click('.pg-meta-chips [data-pct="30"]'); await pg.waitForTimeout(200)
      t.contiene(await pg.$eval('.pg-med-meta', e => e.textContent), 'Para ahorrar 1.500')
      // Restablecer deja todo como antes, y se puede deshacer
      await pg.click('.pg-reset'); await pg.waitForTimeout(300)
      t.igual(await pct(), antes)
      await pg.click('.pg-reset:has-text("Deshacer")'); await pg.waitForTimeout(300)
      t.ok(await pct() < antes, 'Deshacer no recupera el plan')
      // El valor llega a la lista del plan
      const enLista = await pg.evaluate(n => [...document.querySelectorAll('#gastos-lista-plan .var-row')].find(r => r._planCat.includes(n)).querySelector('.variable-input').value, nombre1)
      t.igual(enLista, await pg.inputValue('.pg-inp'))
      await pg.click('.pg-sig'); await pg.waitForTimeout(500)
      t.contiene(await pg.$eval('.pg-cuenta', e => e.textContent), '2 de ')
      t.ok((await pg.$eval('.pg-cuerpo .pg-nom', e => e.textContent)) !== nombre1, 'Siguiente no cambia de categoría')
      await pg.click('.pg-x'); await pg.waitForTimeout(300)
      t.ok(await pg.$eval('.pg', e => e.hidden), 'No se cierra')
      // Desde la barra de iconos se salta a una categoría
      await pg.click('.btn-plan-guiado'); await pg.waitForTimeout(400)
      await pg.click('.pg-sig'); await pg.waitForTimeout(400)
      await pg.click('.pg-saltos button >> nth=3'); await pg.waitForTimeout(400)
      t.contiene(await pg.$eval('.pg-cuenta', e => e.textContent), '4 de ')
      // Consejo sincero si se baja mucho
      await pg.fill('.pg-inp', '0'); await pg.waitForTimeout(300)
      t.ok(await pg.$eval('.pg-aviso', e => e.classList.contains('ojo') || e.textContent === ''), 'Sin aviso al bajar a 0')
      // Terminar: sale el banner «Tu plan» en Tu plan y en Tu meta
      await pg.evaluate(() => irPlanGuiado(filasPlan().length - 1)); await pg.waitForTimeout(300)
      t.contiene(await pg.$eval('.pg-sig', e => e.textContent), 'Terminar')
      await pg.click('.pg-sig'); await pg.waitForTimeout(600)
      t.ok(await pg.isVisible('#plan-banner'), 'No sale el banner del plan')
      t.contiene(await pg.$eval('#plan-banner', e => e.textContent), 'objetivo')
      t.ok(!(await pg.isVisible('.btn-plan-guiado')), 'Sigue el botón aunque el banner ya tiene «Revisar»')
      t.ok(await pg.evaluate(() => document.getElementById('real-veredicto').compareDocumentPosition(document.getElementById('plan-banner')) & Node.DOCUMENT_POSITION_FOLLOWING), 'El banner no va segundo')
      await pg.evaluate(() => irPaso(3)); await pg.waitForTimeout(400)
      t.ok(await pg.isVisible('#plan-banner-meta'), 'No sale el banner en Tu meta')
      t.sinErrores(pg)
      await pg.context().close()
    },
  },
  {
    nombre: 'metas: alguien nuevo sin gastos, cómo funciona y plan con lo que cree',
    async prueba(t) {
      const pg = await t.abrir('mifinanza-metas.html', { datos: vacio(), espera: 2500 })
      await pg.evaluate(() => irPaso(2)); await pg.waitForTimeout(400)
      t.ok(await pg.isVisible('#metas-bienvenida'), 'No sale la bienvenida')
      t.contiene(await pg.$eval('#metas-bienvenida', e => e.textContent), 'Todavía no tenemos gastos tuyos')
      t.contiene(await pg.$eval('#metas-bienvenida', e => e.textContent), 'Apunta tus gastos')
      await pg.click('.mb-plan'); await pg.waitForTimeout(500)
      t.ok(await pg.isVisible('.pg-a-ing'), 'No pide lo que entra')
      t.ok(await pg.$eval('.pg-sig', b => b.disabled), 'Deja seguir sin lo que entra')
      await pg.fill('.pg-a-ing input', '1500'); await pg.waitForTimeout(200)
      await pg.click('.pg-a-op[data-op="10"]'); await pg.waitForTimeout(200)
      await pg.click('.pg-sig'); await pg.waitForTimeout(400)
      t.contiene(await pg.$eval('.pg-media', e => e.textContent), 'crees que gastas')
      t.contiene(await pg.$eval('.pg-cuerpo .pg-nom', e => e.textContent), 'Alquiler')
      await pg.fill('.pg-inp', '600'); await pg.waitForTimeout(200)
      await pg.evaluate(() => irPlanGuiado(filasPlan().length - 1)); await pg.click('.pg-sig'); await pg.waitForTimeout(600)
      t.contiene(await pg.$eval('#plan-banner', e => e.textContent), 'Disponible con tu plan')
      t.sinErrores(pg)
      await pg.context().close()
    },
  },
]

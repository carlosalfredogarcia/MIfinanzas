// netlify/lib/comun.js — lo que comparten las funciones del servidor (no es una función: no se publica sola)

const SUPABASE_URL = 'https://gapeweomesgawnodarsp.supabase.co'
const SUPABASE_KEY = 'sb_publishable_u7ug3SBOsuz2zb56gqBLjw_aLJ0Vvp8'

const CATS_DEFAULT = [
  '🏠 Alquiler', '💳 Crédito', '📱 Línea', '🏋️ Gym', '⛽ Gasolina',
  '💻 Tecnología', '❤️ Salud', '👕 Ropa', '🎉 Salidas', '🌍 Remesas',
  '⚠️ Gastos Imprevistos', '📋 Trámite', '🚗 Vehículo', '📦 Otros',
  '🛒 Supermercado', '💧 Agua', '🧴 Cuidado personal', '📺 Suscripción', '💡 Luz', '🌐 Internet',
  '💼 Nómina'
]

// Modelo de la importación (CSV, Excel, PDF y capturas). Se cambia sin tocar código con la variable
// IMPORT_MODEL de Netlify, p. ej. claude-haiku-5-5 (mucho más barato que Haiku 4.5)
const MODELO_IMPORTAR = process.env.IMPORT_MODEL || 'claude-haiku-4-5'

const NO_CACHE = { 'content-type': 'application/json', 'cache-control': 'no-store, no-cache' }

// Usuario de la sesión de Supabase (null si el token no vale)
async function obtenerUsuario(token) {
  if (!token) return null
  try {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { authorization: `Bearer ${token}`, apikey: SUPABASE_KEY }
    })
    if (!resp.ok) return null
    const data = await resp.json()
    return data.id ? data : null
  } catch {
    return null
  }
}

// Importar (usa la IA y cuesta dinero): solo las cuentas cuya huella SHA-256 del correo esté aquí (10/12/2026: Carlos).
// Se guarda la huella y no el correo porque el repositorio es público. Mismo valor en public/js/comun.js.
const HUELLAS_IMPORTAR = ['ddbc79ae8a463f2869c8312fdad9e795140339ba5b9a2d74b39b34a50fc2559c']
function puedeImportar(usuario) {
  let correo = String((usuario && usuario.email) || '').trim().toLowerCase()
  // En Gmail los puntos no cuentan: se quitan antes de comparar (igual que en public/js/comun.js)
  if (/@(gmail|googlemail)\.com$/.test(correo)) correo = correo.split('@')[0].replace(/\./g, '') + '@gmail.com'
  if (!correo) return false
  return HUELLAS_IMPORTAR.includes(require('crypto').createHash('sha256').update(correo).digest('hex'))
}
const NO_PERMITIDO = { statusCode: 403, headers: NO_CACHE, body: JSON.stringify({ error: 'La importación aún no está disponible' }) }

module.exports = { SUPABASE_URL, SUPABASE_KEY, CATS_DEFAULT, MODELO_IMPORTAR, NO_CACHE, obtenerUsuario, puedeImportar, NO_PERMITIDO }

// auth.js — cargado en todas las páginas protegidas, después del SDK de Supabase
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}

const SUPABASE_URL = 'https://gapeweomesgawnodarsp.supabase.co'
const SUPABASE_KEY = 'sb_publishable_u7ug3SBOsuz2zb56gqBLjw_aLJ0Vvp8'

// Ninguna petición a Supabase espera más de 15 s: si el servidor no contesta, falla y se avisa
// (antes se quedaba dando vueltas sin límite)
const conTiempo = (url, o) => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000)
  return fetch(url, Object.assign({}, o, { signal: c.signal })).finally(() => clearTimeout(t))
}
window.dbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { global: { fetch: conTiempo } })
window.currentUserId = null

// Si a los 6 s la sesión no se ha podido comprobar (servidor o internet lentos), se avisa en vez de dejar la pantalla en blanco
const avisoLento = setTimeout(() => {
  if (window.currentUserId) return
  document.documentElement.style.visibility = 'visible'
  const d = document.createElement('div')
  d.id = 'mf-sin-conexion'
  d.setAttribute('role', 'alert')
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#0a0e1a;color:#e5e7eb;font:600 16px/1.5 Manrope,sans-serif'
  d.innerHTML = '<b style="font-size:20px">Está tardando en conectar</b><span style="color:#94a3b8;max-width:300px">Puede ser tu internet o nuestro servidor. Tus datos están a salvo.</span><button type="button" style="margin-top:6px;padding:14px 22px;border:0;border-radius:14px;background:#10b981;color:#fff;font:800 16px Manrope,sans-serif">Reintentar</button>'
  d.querySelector('button').onclick = () => location.reload()
  ;(document.body || document.documentElement).appendChild(d)
}, 6000)

// Verificación inmediata de sesión — sin delay, sin race conditions
window.dbClient.auth.getSession()
  .then(({ data: { session } }) => {
    if (session) {
      window.currentUserId = session.user.id
      window.currentUserEmail = session.user.email || ''
      clearTimeout(avisoLento)
      const lento = document.getElementById('mf-sin-conexion'); if (lento) lento.remove()
      document.documentElement.style.visibility = 'visible'
      setTimeout(() => document.dispatchEvent(new Event('auth-ready')), 0)
    } else {
      window.location.replace('index.html')
    }
  })
  .catch(() => window.location.replace('index.html'))

// Maneja logout y renovación de token durante la sesión
window.dbClient.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT') {
    window.location.replace('index.html')
  } else if (event === 'TOKEN_REFRESHED' && session) {
    window.currentUserId = session.user.id
  }
})

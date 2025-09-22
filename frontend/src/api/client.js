const API = 'http://127.0.0.1:8000/api';  // <- FIJO para pruebas locales


export function getToken(){
  return localStorage.getItem('access') || ''
}

export async function api(path, opts = {}){
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) }
  const token = getToken()
  if(token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API}${path}`, { ...opts, headers })
  if (!res.ok){
    let msg = 'Error de red'
    try { const data = await res.json(); msg = data.detail || JSON.stringify(data) } catch {}
    throw new Error(msg)
  }
  if(res.status === 204) return null
  return res.json()
}

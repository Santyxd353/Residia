import React, { useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export default function Login(){
  const [email, setEmail] = useState('admin@residia.test')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  const onSubmit = async (e)=>{
    e.preventDefault()
    setLoading(true); setError('')
    try{
      if(!email || !password){
        setError('Completa tu email y contraseña')
        return
      }
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password})
      })
      if(!res.ok){
        const body = await res.json().catch(()=>({}))
        throw new Error(body.detail || 'Credenciales inválidas')
      }
      const data = await res.json()
      localStorage.setItem('access', data.access)
      localStorage.setItem('refresh', data.refresh)
      const meRes = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${data.access}` } })
      const me = await meRes.json()
      localStorage.setItem('me', JSON.stringify(me))
      window.location.href = '/dashboard'
    }catch(err){
      setError(err.message)
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <div className="brand">
          <div className="logo" />
          <h1>Resid-IA</h1>
        </div>
        <p className="subtitle">Ingreso seguro para administración y personal autorizado.</p>

        {error && <div className="error">{error}</div>}

        <form className="form" onSubmit={onSubmit}>
          <div className="row">
            <label className="label">Email</label>
            <input
              className="input"
              placeholder="tucorreo@dominio.com"
              type="email"
              value={email}
              onChange={e=>setEmail(e.target.value)}
              autoFocus
            />
          </div>

          <div className="row">
            <label className="label">Contraseña</label>
            <div className="input-wrap">
              <input
                className="input"
                placeholder="••••••••"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e=>setPassword(e.target.value)}
              />
              <button type="button" className="eye" onClick={()=>setShow(!show)} title={show?'Ocultar':'Mostrar'}>
                {show ? '🙈' : '👁️'}
              </button>
            </div>
            <div className="helper">
              <span></span>
              <a style={{color:'var(--primary)', textDecoration:'none'}} href="#" onClick={e=>e.preventDefault()}>¿Olvidaste tu contraseña?</a>
            </div>
          </div>

          <button className="btn" disabled={loading}>
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <div className="small">© {new Date().getFullYear()} Resid-IA • Acceso autorizado</div>
      </div>
    </div>
  )
}

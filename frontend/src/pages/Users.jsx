import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

const ROLE_OPTIONS = ['ADMIN','SECURITY','MAINTENANCE','RESIDENT']

export default function Users(){
  const me = JSON.parse(localStorage.getItem('me')||'{}')
  const isAdmin = me.role === 'ADMIN' || me.is_superuser
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(()=>{ load() }, [])
  async function load(){
    setLoading(true); setError('')
    try{
      const data = await api('/users/')
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }

  async function changeRole(id, role){
    try{
      await api(`/users/${id}/role`, { method:'PATCH', body: JSON.stringify({role}) })
      setItems(items.map(u=>u.id===id? {...u, role}: u))
    }catch(e){ alert(e.message) }
  }

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
        <div className="brand"><div className="logo"/><h1>Resid-IA</h1></div>
        <nav style={{display:'flex',gap:12}}>
          <a href="/dashboard" style={{color:'var(--text)', textDecoration:'none'}}>Inicio</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/residents" style={{color:'var(--text)', textDecoration:'none'}}>Residentes</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/announcements" style={{color:'var(--text)', textDecoration:'none'}}>Comunicados</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/users" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Usuarios</a>
        </nav>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <span style={{fontSize:12, color:'var(--muted)'}}>{me.email}</span>
          <button className="btn" style={{width:'auto', padding:'8px 10px'}} onClick={()=>{localStorage.clear(); location.href='/login'}}>Salir</button>
        </div>
      </header>

      <main className="container" style={{alignItems:'start'}}>
        <div className="card" style={{maxWidth:1000, width:'100%'}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14}}>
            <div>
              <h2 style={{margin:'0 0 4px 0'}}>Usuarios</h2>
              <p className="subtitle">Solo ADMIN puede cambiar roles.</p>
            </div>
          </div>

          {error && <div className="error" style={{marginBottom:12}}>{error}</div>}
          {loading ? (
            <div className="subtitle">Cargando…</div>
          ) : (
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%', borderCollapse:'collapse'}}>
                <thead style={{textAlign:'left', fontSize:13, color:'var(--muted)'}}>
                  <tr>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>ID</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Email</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Nombre</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Teléfono</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Rol</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(u=>(
                    <tr key={u.id}>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{u.id}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{u.email}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{(u.first_name||'')+' '+(u.last_name||'')}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{u.phone || '-'}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>
                        {isAdmin ? (
                          <select className="input" value={u.role || 'RESIDENT'} onChange={e=>changeRole(u.id, e.target.value)}>
                            {ROLE_OPTIONS.map(r=><option key={r} value={r}>{r}</option>)}
                          </select>
                        ) : (u.role || 'RESIDENT')}
                      </td>
                    </tr>
                  ))}
                  {items.length===0 && (
                    <tr><td colSpan={5} className="subtitle" style={{padding:'16px'}}>No hay usuarios.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Reports(){
  const me = JSON.parse(localStorage.getItem('me')||'{}')
  const isAdmin = me.role === 'ADMIN' || me.is_superuser

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(()=>{
    (async ()=>{
      setLoading(true); setError('')
      try{
        const r = await api('/finance/reports/')
        setData(r)
      }catch(e){ setError(e.message) }finally{ setLoading(false) }
    })()
  },[])

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
        <div className="brand"><div className="logo"/><h1>Resid-IA</h1></div>
        <nav style={{display:'flex',gap:12}}>
          <a href="/dashboard" style={{color:'var(--text)', textDecoration:'none'}}>Inicio</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/expenses" style={{color:'var(--text)', textDecoration:'none'}}>Expensas</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/payments" style={{color:'var(--text)', textDecoration:'none'}}>Pagos</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/reports" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Reportes</a>
        </nav>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <span style={{fontSize:12, color:'var(--muted)'}}>{me.email}</span>
          <button className="btn" style={{width:'auto', padding:'8px 10px'}} onClick={()=>{localStorage.clear(); location.href='/login'}}>Salir</button>
        </div>
      </header>

      <main className="container" style={{alignItems:'start'}}>
        <div className="card" style={{maxWidth:900, width:'100%'}}>
          <h2 style={{margin:'0 0 4px 0'}}>Reportes financieros</h2>
          {!isAdmin && <div className="error" style={{marginTop:12}}>Solo administradores.</div>}

          {error && <div className="error" style={{marginTop:12}}>{error}</div>}
          {loading ? <div className="subtitle">Cargando…</div> : data && (
            <div style={{display:'grid', gap:12}}>
              <div className="card" style={{background:'#0b1224'}}>
                <h3 style={{marginTop:0}}>Ingresos del período</h3>
                <div className="subtitle">Bs {Number(data.total_income||0).toFixed(2)}</div>
              </div>
              <div className="card" style={{background:'#0b1224'}}>
                <h3 style={{marginTop:0}}>Deuda total</h3>
                <div className="subtitle">Bs {Number(data.total_debt||0).toFixed(2)}</div>
              </div>
              <div className="card" style={{background:'#0b1224'}}>
                <h3 style={{marginTop:0}}>Residentes con deuda</h3>
                <div className="subtitle">{data.debtors_count||0}</div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

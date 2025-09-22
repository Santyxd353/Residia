import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Payments(){
  const me = JSON.parse(localStorage.getItem('me')||'{}')
  const isAdmin = me.role === 'ADMIN' || me.is_superuser

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(){
    setLoading(true); setError('')
    try{
      const data = await api('/finance/payments/')
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }
  useEffect(()=>{ load() }, [])

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
        <div className="brand"><div className="logo"/><h1>Resid-IA</h1></div>
        <nav style={{display:'flex',gap:12}}>
          <a href="/dashboard" style={{color:'var(--text)', textDecoration:'none'}}>Inicio</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/expenses" style={{color:'var(--text)', textDecoration:'none'}}>Expensas</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/payments" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Pagos</a>
          {isAdmin && <>
            <span style={{color:'var(--muted)'}}>•</span>
            <a href="/reports" style={{color:'var(--text)', textDecoration:'none'}}>Reportes</a>
          </>}
        </nav>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <span style={{fontSize:12, color:'var(--muted)'}}>{me.email}</span>
          <button className="btn" style={{width:'auto', padding:'8px 10px'}} onClick={()=>{localStorage.clear(); location.href='/login'}}>Salir</button>
        </div>
      </header>

      <main className="container" style={{alignItems:'start'}}>
        <div className="card" style={{maxWidth:1000, width:'100%'}}>
          <h2 style={{margin:'0 0 4px 0'}}>Historial de pagos</h2>
          <p className="subtitle">Comprobantes y transacciones registradas.</p>

          {error && <div className="error" style={{marginBottom:12}}>{error}</div>}
          {loading ? <div className="subtitle">Cargando…</div> : (
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%', borderCollapse:'collapse'}}>
                <thead style={{textAlign:'left', fontSize:13, color:'var(--muted)'}}>
                  <tr>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Ref</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Expensa</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Periodo</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Monto</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(p=>(
                    <tr key={p.id}>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{p.ref_code}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{p.expense}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{p.expense_detail?.period || '-'}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>Bs {Number(p.amount).toFixed(2)}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{p.paid_at}</td>
                    </tr>
                  ))}
                  {items.length===0 && <tr><td colSpan={5} className="subtitle" style={{padding:'16px'}}>Aún no registras pagos.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

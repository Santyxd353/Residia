import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function MyExpenses(){
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(){
    setLoading(true); setError('')
    try{
      const data = await api('/finance/my-expenses')
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }
  useEffect(()=>{ load() },[])

  return (
    <div className="container" style={{minHeight:'100vh', paddingTop:24}}>
      <h2>Mis expensas</h2>
      <p className="subtitle">Detalle de saldos, pagos y deudas.</p>
      {error && <div className="error">{error}</div>}
      {loading ? <div className="subtitle">Cargando…</div> : (
        <div className="card" style={{maxWidth:900}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Período</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Emitida</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Vence</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Monto</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Pagado</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it=>(
                <tr key={it.id}>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{it.period}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{it.issued_at}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{it.due_date}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>Bs {Number(it.amount).toFixed(2)}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>Bs {Number(it.total_paid||0).toFixed(2)}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{it.status}</td>
                </tr>
              ))}
              {items.length===0 && <tr><td colSpan={6} className="subtitle" style={{padding:12}}>No hay expensas cargadas.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

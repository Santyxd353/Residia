import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function MyPayments(){
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load(){
    setLoading(true); setError('')
    try{
      const data = await api('/finance/my-payments')
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }
  useEffect(()=>{ load() },[])

  async function viewReceipt(id){
    try{
      const d = await api(`/finance/payments/${id}`)
      alert(`Comprobante\n\nRef: ${d.reference||'-'}\nMonto: Bs ${d.amount}\nMetodo: ${d.method}\nFecha: ${d.paid_at}`)
    }catch(e){ alert(e.message) }
  }

  return (
    <div className="container" style={{minHeight:'100vh', paddingTop:24}}>
      <h2>Mis pagos</h2>
      <p className="subtitle">Historial de pagos y comprobante simple.</p>
      {error && <div className="error">{error}</div>}
      {loading ? <div className="subtitle">Cargando…</div> : (
        <div className="card" style={{maxWidth:900}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>ID</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Monto</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Método</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Referencia</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Fecha</th>
                <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}></th>
              </tr>
            </thead>
            <tbody>
              {items.map(p=>(
                <tr key={p.id}>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{p.id}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>Bs {Number(p.amount).toFixed(2)}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{p.method}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{p.reference||'-'}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{p.paid_at}</td>
                  <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>
                    <button className="btn" style={{width:'auto'}} onClick={()=>viewReceipt(p.id)}>Comprobante</button>
                  </td>
                </tr>
              ))}
              {items.length===0 && <tr><td colSpan={6} className="subtitle" style={{padding:12}}>No tienes pagos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

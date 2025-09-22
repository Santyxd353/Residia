import React, { useEffect, useState } from 'react'
import { api } from '../api/client'
import Modal from '../components/Modal'

export default function Expenses(){
  const me = JSON.parse(localStorage.getItem('me')||'{}')
  const isAdmin = me.role === 'ADMIN' || me.is_superuser

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selected, setSelected] = useState(null) // expensa a pagar
  const [amount, setAmount] = useState('')

  async function load(){
    setLoading(true); setError('')
    try{
      const data = await api('/finance/expenses/')
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }
  useEffect(()=>{ load() }, [])

  function openPay(expense){
    const paid = (expense.payments||[]).reduce((sum,p)=>sum+Number(p.amount||0),0)
    const due = Number(expense.amount) - paid
    setSelected(expense)
    setAmount(String(due > 0 ? due.toFixed(2) : '0.00'))
    setOpen(true)
  }

  async function confirmPay(){
    if(!selected) return
    setSaving(true); setError('')
    try{
      await api('/finance/payments/', {
        method:'POST',
        body: JSON.stringify({
          expense: selected.id,
          amount: Number(amount||0),
          method: 'ONLINE'
        })
      })
      setOpen(false)
      await load()
    }catch(e){ setError(e.message) }finally{ setSaving(false) }
  }

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
        <div className="brand"><div className="logo"/><h1>Resid-IA</h1></div>
        <nav style={{display:'flex',gap:12}}>
          <a href="/dashboard" style={{color:'var(--text)', textDecoration:'none'}}>Inicio</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/expenses" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Expensas</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/payments" style={{color:'var(--text)', textDecoration:'none'}}>Pagos</a>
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
        <div className="card" style={{maxWidth:1100, width:'100%'}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14}}>
            <div>
              <h2 style={{margin:'0 0 4px 0'}}>Estado de cuenta</h2>
              <p className="subtitle">Consulta tus expensas y registra pagos en línea.</p>
            </div>
          </div>

          {error && <div className="error" style={{marginBottom:12}}>{error}</div>}
          {loading ? <div className="subtitle">Cargando…</div> : (
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%', borderCollapse:'collapse'}}>
                <thead style={{textAlign:'left', fontSize:13, color:'var(--muted)'}}>
                  <tr>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>ID</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Periodo</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Monto</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Pagado</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Estado</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Vence</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44', textAlign:'right'}}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(e=>{
                    const paid = (e.payments||[]).reduce((s,p)=>s+Number(p.amount||0),0)
                    const due = Number(e.amount)-paid
                    return (
                      <tr key={e.id}>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{e.id}</td>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{e.period}</td>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>Bs {Number(e.amount).toFixed(2)}</td>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>Bs {paid.toFixed(2)}</td>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{e.status}</td>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{e.due_date || '-'}</td>
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a', textAlign:'right'}}>
                          {due > 0 ? (
                            <button className="btn" style={{width:'auto'}} onClick={()=>openPay(e)}>Pagar</button>
                          ) : <span className="small" style={{color:'var(--muted)'}}>Sin deuda</span>}
                        </td>
                      </tr>
                    )
                  })}
                  {items.length===0 && <tr><td colSpan={7} className="subtitle" style={{padding:'16px'}}>No hay expensas.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Modal open={open} title={'Pagar expensa'} onClose={()=>setOpen(false)}
        footer={
          <div style={{display:'flex', gap:8, justifyContent:'flex-end'}}>
            <button className="btn" style={{width:'auto', background:'linear-gradient(135deg,#64748b,#334155)', color:'#e2e8f0'}} onClick={()=>setOpen(false)}>Cancelar</button>
            <button className="btn" style={{width:'auto'}} disabled={saving} onClick={confirmPay}>{saving?'Procesando…':'Confirmar pago'}</button>
          </div>
        }
      >
        {selected && (
          <>
            <div className="row">
              <label className="label">Periodo</label>
              <input className="input" value={selected.period} readOnly />
            </div>
            <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
              <div>
                <label className="label">Monto a pagar (Bs)</label>
                <input className="input" type="number" value={amount} onChange={e=>setAmount(e.target.value)} />
              </div>
              <div>
                <label className="label">Método</label>
                <input className="input" value="ONLINE" readOnly />
              </div>
            </div>
          </>
        )}
        {error && <div className="error" style={{marginTop:8}}>{error}</div>}
      </Modal>
    </div>
  )
}

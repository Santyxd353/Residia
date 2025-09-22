import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Bookings(){
  const [areas, setAreas] = useState([])
  const [reservas, setReservas] = useState([])
  const [form, setForm] = useState({ area:'', resident:'', date:'', start_time:'', end_time:'', notes:'' })
  const [error, setError] = useState('')

  async function load(){
    try{
      const a = await api('/bookings/areas')
      setAreas(a)
      const r = await api('/bookings/reservations')
      setReservas(r)
    }catch(e){ setError(e.message) }
  }
  useEffect(()=>{ load() },[])

  async function createArea(){
    if(!form.area_name) return
    try{
      await api('/bookings/areas', {method:'POST', body:JSON.stringify({name:form.area_name, description:''})})
      setForm(f=>({...f, area_name:''}))
      await load()
    }catch(e){ alert(e.message) }
  }

  async function createReserva(){
    const {area, resident, date, start_time, end_time, notes} = form
    if(!area || !resident || !date || !start_time || !end_time){ setError('Completa todos los datos'); return }
    try{
      await api('/bookings/reservations', { method:'POST', body:JSON.stringify({area:Number(area), resident:Number(resident), date, start_time, end_time, notes}) })
      setForm({ area:'', resident:'', date:'', start_time:'', end_time:'', notes:'', area_name:form.area_name||'' })
      await load()
    }catch(e){ setError(e.message) }
  }

  return (
    <div className="container" style={{minHeight:'100vh', paddingTop:24}}>
      <h2>Reservas de áreas comunes</h2>
      <p className="subtitle">Crea áreas y registra reservas.</p>
      {error && <div className="error">{error}</div>}

      <div className="card" style={{maxWidth:1000, marginBottom:16}}>
        <h3 style={{marginTop:0}}>Crear área</h3>
        <div className="row" style={{display:'flex', gap:8}}>
          <input className="input" placeholder="Nombre área (ej. Piscina)" value={form.area_name||''} onChange={e=>setForm({...form, area_name:e.target.value})} />
          <button className="btn" style={{width:'auto'}} onClick={createArea}>Crear</button>
        </div>
        <div style={{marginTop:8}} className="small">Áreas: {areas.map(a=>a.name).join(', ')||'—'}</div>
      </div>

      <div className="card" style={{maxWidth:1000}}>
        <h3 style={{marginTop:0}}>Nueva reserva</h3>
        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8}}>
          <select className="input" value={form.area} onChange={e=>setForm({...form, area:e.target.value})}>
            <option value="">Área</option>
            {areas.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <input className="input" placeholder="ID residente (tu id)" value={form.resident} onChange={e=>setForm({...form, resident:e.target.value})}/>
          <input className="input" type="date" value={form.date} onChange={e=>setForm({...form, date:e.target.value})}/>
          <input className="input" type="time" value={form.start_time} onChange={e=>setForm({...form, start_time:e.target.value})}/>
          <input className="input" type="time" value={form.end_time} onChange={e=>setForm({...form, end_time:e.target.value})}/>
          <input className="input" placeholder="Notas" value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})}/>
        </div>
        <div style={{marginTop:8}}>
          <button className="btn" style={{width:'auto'}} onClick={createReserva}>Reservar</button>
        </div>
      </div>

      <div className="card" style={{maxWidth:1000, marginTop:16}}>
        <h3 style={{marginTop:0}}>Mis reservas</h3>
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead><tr>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Área</th>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Fecha</th>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Horario</th>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Notas</th>
          </tr></thead>
          <tbody>
            {reservas.map(r=>(
              <tr key={r.id}>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{areas.find(a=>a.id===r.area)?.name || r.area}</td>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{r.date}</td>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{r.start_time}–{r.end_time}</td>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{r.notes||'-'}</td>
              </tr>
            ))}
            {reservas.length===0 && <tr><td colSpan={4} className="subtitle" style={{padding:12}}>Sin reservas.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

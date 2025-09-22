import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Incidents(){
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ resident:'', title:'', description:'', photo_url:'', location:'' })
  const [error, setError] = useState('')

  async function load(){
    try{
      const d = await api('/incidents')
      setItems(d)
    }catch(e){ setError(e.message) }
  }
  useEffect(()=>{ load() },[])

  async function createIncident(){
    const {resident, title, description, photo_url, location} = form
    if(!resident || !title || !description){ setError('Completa residente, título y descripción'); return }
    try{
      await api('/incidents', { method:'POST', body: JSON.stringify({resident:Number(resident), title, description, photo_url, location}) })
      setForm({ resident:'', title:'', description:'', photo_url:'', location:'' })
      await load()
    }catch(e){ setError(e.message) }
  }

  return (
    <div className="container" style={{minHeight:'100vh', paddingTop:24}}>
      <h2>Incidencias</h2>
      <p className="subtitle">Reporta problemas y consulta tu historial.</p>
      {error && <div className="error">{error}</div>}

      <div className="card" style={{maxWidth:900, marginBottom:16}}>
        <h3 style={{marginTop:0}}>Nueva incidencia</h3>
        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
          <input className="input" placeholder="ID residente" value={form.resident} onChange={e=>setForm({...form, resident:e.target.value})}/>
          <input className="input" placeholder="Título" value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/>
        </div>
        <div className="row">
          <textarea className="input" rows={4} placeholder="Descripción" value={form.description} onChange={e=>setForm({...form, description:e.target.value})}/>
        </div>
        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
          <input className="input" placeholder="Foto (URL)" value={form.photo_url} onChange={e=>setForm({...form, photo_url:e.target.value})}/>
          <input className="input" placeholder="Ubicación" value={form.location} onChange={e=>setForm({...form, location:e.target.value})}/>
        </div>
        <button className="btn" style={{width:'auto'}} onClick={createIncident}>Registrar</button>
      </div>

      <div className="card" style={{maxWidth:900}}>
        <h3 style={{marginTop:0}}>Mis incidencias</h3>
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead><tr>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Título</th>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Estado</th>
            <th style={{padding:8, borderBottom:'1px solid #1f2a44'}}>Fecha</th>
          </tr></thead>
          <tbody>
            {items.map(i=>(
              <tr key={i.id}>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{i.title}</td>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{i.status}</td>
                <td style={{padding:8, borderBottom:'1px solid #0f172a'}}>{i.created_at}</td>
              </tr>
            ))}
            {items.length===0 && <tr><td colSpan={3} className="subtitle" style={{padding:12}}>Sin incidencias.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

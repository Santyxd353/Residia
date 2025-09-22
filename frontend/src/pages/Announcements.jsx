import React, { useEffect, useState } from 'react'
import { api } from '../api/client'
import Modal from '../components/Modal'

export default function Announcements(){
  const me = JSON.parse(localStorage.getItem('me')||'{}')
  const isAdmin = me.role === 'ADMIN' || me.is_superuser

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    title:'', body:'', audience:'ALL', starts_at:'', ends_at:''
  })

  async function load(){
    setLoading(true); setError('')
    try{
      const qs = search ? `?search=${encodeURIComponent(search)}` : ''
      const data = await api(`/announcements/${qs}`)
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }
  useEffect(()=>{ load() }, [])
  useEffect(()=>{ const t=setTimeout(load, 400); return ()=>clearTimeout(t) }, [search])

  function openCreate(){
    setEditingId(null)
    setForm({title:'', body:'', audience:'ALL', starts_at:'', ends_at:''})
    setOpen(true)
  }
  function openEdit(a){
    setEditingId(a.id)
    setForm({
      title:a.title, body:a.body, audience:a.audience,
      starts_at:a.starts_at ? a.starts_at.replace('Z','') : '',
      ends_at:a.ends_at ? a.ends_at.replace('Z','') : ''
    })
    setOpen(true)
  }

  async function save(){
    setSaving(true); setError('')
    try{
      const payload = {...form}
      // Si dejas vacías fechas, que vayan como null
      if(!payload.starts_at) payload.starts_at = null
      if(!payload.ends_at) payload.ends_at = null
      if(editingId){
        await api(`/announcements/${editingId}/`, { method:'PUT', body: JSON.stringify(payload) })
      }else{
        await api(`/announcements/`, { method:'POST', body: JSON.stringify(payload) })
      }
      setOpen(false); await load()
    }catch(e){ setError(e.message) }finally{ setSaving(false) }
  }

  async function remove(id){
    if(!confirm('¿Eliminar comunicado?')) return
    try{ await api(`/announcements/${id}/`, { method:'DELETE' }); await load() }
    catch(e){ alert(e.message) }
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
          <a href="/announcements" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Comunicados</a>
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
              <h2 style={{margin:'0 0 4px 0'}}>Comunicados</h2>
              <p className="subtitle">Publica avisos internos para residentes y personal. Los no-admin solo leen.</p>
            </div>
            {isAdmin && <button className="btn" style={{width:'auto'}} onClick={openCreate}>+ Nuevo comunicado</button>}
          </div>

          <div style={{display:'flex', gap:12, marginBottom:12}}>
            <input className="input" placeholder="Buscar por título o contenido…" value={search} onChange={e=>setSearch(e.target.value)} />
          </div>

          {error && <div className="error" style={{marginBottom:12}}>{error}</div>}
          {loading ? <div className="subtitle">Cargando…</div> : (
            <div style={{display:'grid', gap:12}}>
              {items.map(a=>(
                <div key={a.id} className="card" style={{border:'1px solid #1f2a44', padding:16}}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'start', gap:12}}>
                    <div>
                      <h3 style={{margin:'0 0 6px 0'}}>{a.title}</h3>
                      <div className="subtitle" dangerouslySetInnerHTML={{__html: a.body.replace(/\n/g,'<br/>')}} />
                      <div className="subtitle" style={{marginTop:8}}>
                        Audiencia: <b>{a.audience}</b>
                        {a.starts_at && <> • Desde: {new Date(a.starts_at).toLocaleString()}</>}
                        {a.ends_at && <> • Hasta: {new Date(a.ends_at).toLocaleString()}</>}
                      </div>
                    </div>
                    {isAdmin && (
                      <div style={{display:'flex', gap:8}}>
                        <button className="btn" style={{width:'auto', padding:'8px 10px'}} onClick={()=>openEdit(a)}>Editar</button>
                        <button className="btn" style={{width:'auto', padding:'8px 10px', background:'linear-gradient(135deg,#ef4444,#b91c1c)', color:'#fee2e2'}} onClick={()=>remove(a.id)}>Eliminar</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {items.length===0 && <div className="subtitle">No hay comunicados vigentes.</div>}
            </div>
          )}
        </div>
      </main>

      <Modal open={open} title={editingId ? 'Editar comunicado' : 'Nuevo comunicado'} onClose={()=>setOpen(false)}
        footer={
          <div style={{display:'flex', gap:8, justifyContent:'flex-end'}}>
            <button className="btn" style={{width:'auto', background:'linear-gradient(135deg,#64748b,#334155)', color:'#e2e8f0'}} onClick={()=>setOpen(false)}>Cancelar</button>
            <button className="btn" style={{width:'auto'}} disabled={saving} onClick={save}>{saving?'Guardando…':'Guardar'}</button>
          </div>
        }
      >
        <div className="row">
          <label className="label">Título</label>
          <input className="input" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} placeholder="Título del comunicado" />
        </div>
        <div className="row">
          <label className="label">Contenido</label>
          <textarea className="input" rows="5" value={form.body} onChange={e=>setForm({...form, body:e.target.value})} placeholder="Escribe el comunicado..."/>
        </div>
        <div className="row">
          <label className="label">Audiencia</label>
          <select className="input" value={form.audience} onChange={e=>setForm({...form, audience:e.target.value})}>
            <option value="ALL">Todos</option>
            <option value="RESIDENTS">Residentes</option>
            <option value="STAFF">Personal</option>
          </select>
        </div>
        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <div>
            <label className="label">Desde</label>
            <input className="input" type="datetime-local" value={form.starts_at} onChange={e=>setForm({...form, starts_at:e.target.value})}/>
          </div>
          <div>
            <label className="label">Hasta</label>
            <input className="input" type="datetime-local" value={form.ends_at} onChange={e=>setForm({...form, ends_at:e.target.value})}/>
          </div>
        </div>
      </Modal>
    </div>
  )
}

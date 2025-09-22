import React, { useEffect, useState } from 'react'
import { api } from '../api/client'
import Modal from '../components/Modal'

export default function Residents(){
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
    resident_type: 'OWNER',
    house_number: '',
    user: { email:'', first_name:'', last_name:'', national_id:'', phone:'', photo_url:'' },
    vehicles: [{ plate:'', make:'', model:'', color:'' }]
  })

  async function load(){
    setLoading(true); setError('')
    try{
      // buscador deshabilitado por ahora ⇒ siempre trae todo
      const data = await api(`/residents/`)
      setItems(data)
    }catch(e){ setError(e.message) }finally{ setLoading(false) }
  }

  useEffect(()=>{ load() }, [])

  function openCreate(){
    setEditingId(null)
    setForm({
      resident_type:'OWNER',
      house_number:'',
      user:{ email:'', first_name:'', last_name:'', national_id:'', phone:'', photo_url:'' },
      vehicles:[ { plate:'', make:'', model:'', color:'' } ]
    })
    setOpen(true)
  }

  function updateUser(field, value){
    setForm(prev=>({ ...prev, user:{ ...prev.user, [field]: value } }))
  }

  function updateVehicle(idx, field, value){
    setForm(prev=>{
      const v = [...prev.vehicles]
      v[idx] = { ...v[idx], [field]: value }
      return { ...prev, vehicles: v }
    })
  }
  function addVehicle(){
    setForm(prev=>({ ...prev, vehicles: [...prev.vehicles, { plate:'', make:'', model:'', color:'' }] }))
  }
  function removeVehicle(idx){
    setForm(prev=>{
      const v = prev.vehicles.filter((_,i)=>i!==idx)
      return { ...prev, vehicles: v.length? v : [{ plate:'', make:'', model:'', color:'' }] }
    })
  }

  async function save(){
    if(!form.house_number) { setError('Ingresa el número de casa'); return }
    if(!form.user.email) { setError('Ingresa el email del residente'); return }
    if(!form.user.national_id){ setError('Ingresa el CI'); return }
    setSaving(true); setError('')
    try{
      if (editingId){
        // Edición simple: tipo + casa + datos de usuario
        await api(`/residents/${editingId}/update_all`, {
          method:'PATCH',
          body: JSON.stringify({
            resident_type: form.resident_type,
            house_number: form.house_number,
            user: form.user
          }),
        })
      } else {
        // Alta completa (crea user + resident + vehículos)
        await api(`/residents/register`, {
          method:'POST',
          body: JSON.stringify(form),
        })
      }
      setOpen(false)
      await load()
    }catch(e){ setError(e.message) }finally{ setSaving(false) }
  }

  async function remove(id){
    if(!confirm('¿Eliminar residente?')) return
    try{
      await api(`/residents/${id}/`, { method:'DELETE' })
      await load()
    }catch(e){ alert(e.message) }
  }

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
        <div className="brand"><div className="logo"/><h1>Resid-IA</h1></div>
        <nav style={{display:'flex',gap:12}}>
          <a href="/dashboard" style={{color:'var(--text)', textDecoration:'none'}}>Inicio</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/residents" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Residentes</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/announcements" style={{color:'var(--text)', textDecoration:'none'}}>Comunicados</a>
        </nav>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <span style={{fontSize:12, color:'var(--muted)'}}>{me.email}</span>
          <button className="btn" style={{width:'auto', padding:'8px 10px'}} onClick={()=>{localStorage.clear(); location.href='/login'}}>Salir</button>
        </div>
      </header>

      <main className="container" style={{alignItems:'start'}}>
        <div className="card" style={{maxWidth:1200, width:'100%'}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14}}>
            <div>
              <h2 style={{margin:'0 0 4px 0'}}>Residentes</h2>
              <p className="subtitle">Registro completo: CI, nombre, teléfono, número de casa, vehículos y foto.</p>
            </div>
            {isAdmin && <button className="btn" onClick={openCreate} style={{width:'auto'}}>+ Nuevo residente</button>}
          </div>

          <div style={{display:'flex', gap:12, marginBottom:12}}>
            <input className="input" placeholder="Buscar (próximamente)..." value={search} onChange={e=>setSearch(e.target.value)} disabled />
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
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>CI</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Nombre</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Teléfono</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Casa</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Tipo</th>
                    <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44'}}>Inicio</th>
                    {isAdmin && <th style={{padding:'10px 8px', borderBottom:'1px solid #1f2a44', textAlign:'right'}}>Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {items.map(r=>(
                    <tr key={r.id}>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{r.id}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{r.user_detail?.email || r.user}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{r.user_detail?.national_id || '-'}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>
                        {(r.user_detail?.first_name || '') + ' ' + (r.user_detail?.last_name || '')}
                      </td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{r.user_detail?.phone || '-'}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>
                        {r.unit_detail ? r.unit_detail.house_number : '-'}
                      </td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{r.resident_type}</td>
                      <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a'}}>{r.start_date}</td>
                      {isAdmin && (
                        <td style={{padding:'10px 8px', borderBottom:'1px solid #0f172a', textAlign:'right', display:'flex', gap:8, justifyContent:'flex-end'}}>
                          <button
                            className="btn"
                            style={{width:'auto', padding:'8px 10px'}}
                            onClick={()=>{
                              setEditingId(r.id)
                              setForm({
                                resident_type: r.resident_type,
                                house_number: r.unit_detail?.house_number || '',
                                user: {
                                  email: r.user_detail?.email || '',
                                  first_name: r.user_detail?.first_name || '',
                                  last_name: r.user_detail?.last_name || '',
                                  national_id: r.user_detail?.national_id || '',
                                  phone: r.user_detail?.phone || '',
                                  photo_url: r.user_detail?.photo_url || ''
                                },
                                vehicles: [{ plate:'', make:'', model:'', color:'' }] // edición de vehículos después
                              })
                              setOpen(true)
                            }}
                          >Editar</button>

                          <button className="btn" style={{width:'auto', padding:'8px 10px', background:'linear-gradient(135deg,#ef4444,#b91c1c)', color:'#fee2e2'}} onClick={()=>remove(r.id)}>Eliminar</button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {items.length===0 && (
                    <tr><td colSpan={9} className="subtitle" style={{padding:'16px'}}>No hay residentes aún.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Modal
        open={open}
        title={editingId ? 'Editar residente' : 'Nuevo residente'}
        onClose={()=>setOpen(false)}
        footer={
          <div style={{display:'flex', gap:8, justifyContent:'flex-end'}}>
            <button className="btn" style={{width:'auto', background:'linear-gradient(135deg,#64748b,#334155)', color:'#e2e8f0'}} onClick={()=>setOpen(false)}>Cancelar</button>
            <button className="btn" style={{width:'auto'}} disabled={saving} onClick={save}>{saving?'Guardando…':'Guardar'}</button>
          </div>
        }
      >
        <div className="row">
          <label className="label">Número de casa</label>
          <input className="input" placeholder="Ej: 35" value={form.house_number} onChange={e=>setForm({...form, house_number:e.target.value})} />
        </div>

        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <div>
            <label className="label">Tipo</label>
            <select className="input" value={form.resident_type} onChange={e=>setForm({...form, resident_type:e.target.value})}>
              <option value="OWNER">OWNER</option>
              <option value="TENANT">TENANT</option>
            </select>
          </div>
          <div>
            <label className="label">CI</label>
            <input className="input" placeholder="Carnet de identidad" value={form.user.national_id} onChange={e=>updateUser('national_id', e.target.value)} />
          </div>
        </div>

        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <div>
            <label className="label">Nombre</label>
            <input className="input" placeholder="Nombre(s)" value={form.user.first_name} onChange={e=>updateUser('first_name', e.target.value)} />
          </div>
          <div>
            <label className="label">Apellido</label>
            <input className="input" placeholder="Apellido(s)" value={form.user.last_name} onChange={e=>updateUser('last_name', e.target.value)} />
          </div>
        </div>

        <div className="row" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="correo@dominio.com" value={form.user.email} onChange={e=>updateUser('email', e.target.value)} />
          </div>
          <div>
            <label className="label">Teléfono</label>
            <input className="input" placeholder="+591 ..." value={form.user.phone} onChange={e=>updateUser('phone', e.target.value)} />
          </div>
        </div>

        <div className="row">
          <label className="label">Foto (URL)</label>
          <input className="input" placeholder="https://..." value={form.user.photo_url} onChange={e=>updateUser('photo_url', e.target.value)} />
          <small className="small">Más adelante podemos permitir subir archivo; por ahora una URL alcanza.</small>
        </div>

        <div className="row">
          <label className="label">Vehículos</label>
          <div style={{display:'grid', gap:8}}>
            {form.vehicles.map((v,idx)=>(
              <div key={idx} style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr auto', gap:8}}>
                <input className="input" placeholder="Placa" value={v.plate} onChange={e=>updateVehicle(idx,'plate',e.target.value)} />
                <input className="input" placeholder="Marca" value={v.make} onChange={e=>updateVehicle(idx,'make',e.target.value)} />
                <input className="input" placeholder="Modelo" value={v.model} onChange={e=>updateVehicle(idx,'model',e.target.value)} />
                <input className="input" placeholder="Color" value={v.color} onChange={e=>updateVehicle(idx,'color',e.target.value)} />
                <button type="button" className="btn" style={{width:'auto', background:'linear-gradient(135deg,#ef4444,#b91c1c)', color:'#fee2e2'}} onClick={()=>removeVehicle(idx)}>Quitar</button>
              </div>
            ))}
            <button type="button" className="btn" style={{width:'auto'}} onClick={addVehicle}>+ Agregar vehículo</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

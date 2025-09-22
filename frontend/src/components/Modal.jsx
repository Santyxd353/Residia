import React from 'react'

export default function Modal({open, title, children, footer, onClose}){
  if(!open) return null
  return (
    <div style={{
      position:'fixed', inset:0, display:'grid', placeItems:'center',
      background:'rgba(0,0,0,.5)', zIndex:50, padding:16
    }}>
      <div className="card" style={{maxWidth:520, width:'100%'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
          <h3 style={{margin:0}}>{title}</h3>
          <button onClick={onClose} className="btn" style={{padding:'6px 10px', width:'auto'}}>Cerrar</button>
        </div>
        <div style={{display:'grid', gap:12}}>
          {children}
        </div>
        {footer && <div style={{marginTop:12}}>{footer}</div>}
      </div>
    </div>
  )
}

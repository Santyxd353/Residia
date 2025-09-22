import React from 'react'

export default function Dashboard(){
  const me = JSON.parse(localStorage.getItem('me')||'{}')
  const isAdmin = me.role === 'ADMIN' || me.is_superuser

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
        <div className="brand"><div className="logo"/><h1>Resid-IA</h1></div>
        <nav style={{display:'flex',gap:12}}>
          <a href="/dashboard" style={{color:'var(--primary)', textDecoration:'none', fontWeight:700}}>Inicio</a>
          <span style={{color:'var(--muted)'}}>•</span>
          {isAdmin && <a href="/residents" style={{color:'var(--text)', textDecoration:'none'}}>Residentes</a>}
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/announcements" style={{color:'var(--text)', textDecoration:'none'}}>Comunicados</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/expenses" style={{color:'var(--text)', textDecoration:'none'}}>Expensas</a>
          <span style={{color:'var(--muted)'}}>•</span>
          <a href="/payments" style={{color:'var(--text)', textDecoration:'none'}}>Pagos</a>
          {isAdmin && <>
            <span style={{color:'var(--muted)'}}>•</span>
            <a href="/reports" style={{color:'var(--text)', textDecoration:'none'}}>Reportes</a>
          </>}
        </nav>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <span style={{fontSize:12, color:'var(--muted)'}}>{me.email} · rol: {me.role || (me.is_superuser?'ADMIN':'')}</span>
          <button className="btn" style={{width:'auto', padding:'8px 10px'}} onClick={()=>{localStorage.clear(); location.href='/login'}}>Salir</button>
        </div>
      </header>

      <main className="container" style={{alignItems:'start'}}>
        <div className="card" style={{maxWidth:900, width:'100%'}}>
          <h2 style={{marginTop:0}}>Bienvenido{me.first_name?`, ${me.first_name}`:''}</h2>
          <p className="subtitle">Accesos rápidos</p>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:12}}>
            <a className="btn" style={{textAlign:'center'}} href="/expenses">Estado de expensas</a>
            <a className="btn" style={{textAlign:'center'}} href="/payments">Historial de pagos</a>
            <a className="btn" style={{textAlign:'center'}} href="/announcements">Comunicados</a>
            {isAdmin && (
              <>
                <a className="btn" style={{textAlign:'center'}} href="/residents">CRUD Residentes</a>
                <a className="btn" style={{textAlign:'center'}} href="/reports">Reportes financieros</a>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

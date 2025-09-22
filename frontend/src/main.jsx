import './styles.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Residents from './pages/Residents.jsx'
import Announcements from './pages/Announcements.jsx'
import Users from './pages/Users.jsx'
import MyExpenses from './pages/MyExpenses.jsx'
import MyPayments from './pages/MyPayments.jsx'
import Reports from './pages/Reports.jsx'
import Bookings from './pages/Bookings.jsx'
import Incidents from './pages/Incidents.jsx'
import Expenses from './pages/Expenses.jsx'
import Payments from './pages/Payments.jsx'
function RequireAuth({children}){
  const token = localStorage.getItem('access')
  return token ? children : <Navigate to="/login" replace />
}


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<RequireAuth><Dashboard/></RequireAuth>} />
      <Route path="/residents" element={<RequireAuth><Residents/></RequireAuth>} />
      <Route path="/announcements" element={<RequireAuth><Announcements/></RequireAuth>} />
      {/* NUEVO */}
      <Route path="/expenses" element={<RequireAuth><Expenses/></RequireAuth>} />
      <Route path="/payments" element={<RequireAuth><Payments/></RequireAuth>} />
      <Route path="/reports" element={<RequireAuth><Reports/></RequireAuth>} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  </BrowserRouter>
)
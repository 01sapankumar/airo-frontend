import './App.css'
import Airo from './airo.jsx'
import Footer from './footer.jsx'
import { Routes, Route } from 'react-router-dom'
import AdminLogin from './admin/Login.jsx'
import AdminDashboard from './admin/Dashboard.jsx'
import ProtectedRoute from './admin/ProtectedRoute.jsx'
import Inquiry from './inquiry.jsx'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="min-h-screen w-full bg-gradient-to-b from-slate-900 to-slate-800">
            <Airo />
            <Footer />
          </div>
        }
      />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/inquiry" element={<Inquiry />} />
    </Routes>
  )
}

export default App

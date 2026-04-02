import { useAuth } from '../context/AuthContext'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'

export default function Admin() {
  const { isVerified, checking } = useAuth()

  if (checking) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-deep)'
      }}>
        <div style={{
          width: '40px', height: '40px',
          border: '3px solid rgba(46,196,182,0.2)',
          borderTopColor: 'var(--teal)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}></div>
      </div>
    )
  }

  return isVerified ? <AdminDashboard /> : <AdminLogin />
}

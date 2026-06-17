import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MapPin, ArrowLeftRight, AlertCircle, LogOut, Landmark, BarChart3, Users, Handshake } from 'lucide-react';

const nav = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/parcels', label: 'Land Parcels', icon: MapPin },
  { path: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
  { path: '/encumbrances', label: 'Encumbrances', icon: AlertCircle },
  { path: '/reports', label: 'Reports & Export', icon: BarChart3 },
  { path: '/staff', label: 'Staff', icon: Users },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('lr_user') || '{}');

  function logout() { localStorage.removeItem('lr_token'); localStorage.removeItem('lr_user'); navigate('/login'); }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 240, background: '#1B3A6B', color: 'white', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100 }}>
        <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <img src="/icon.svg" alt="" width={32} height={32} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.98rem', letterSpacing: 0.3 }}>LandRegistry JM</div>
              <div style={{ fontSize: '0.65rem', opacity: 0.7, letterSpacing: 1.2, textTransform: 'uppercase' }}>National Land Agency</div>
            </div>
          </div>
        </div>
        <div style={{ padding: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 8, padding: '0.6rem 0.9rem' }}>
            <div style={{ fontSize: '0.78rem', opacity: 0.75 }}>{user.role?.replace('_', ' ').toUpperCase()}</div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: 2 }}>{user.name}</div>
            {user.organisation && <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: 1 }}>{user.organisation}</div>}
          </div>
        </div>
        <nav style={{ flex: 1, padding: '0.75rem' }}>
          {nav.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path;
            return (
              <Link key={path} to={path} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.9rem', borderRadius: 8, marginBottom: 2, fontWeight: active ? 700 : 500, fontSize: '0.9rem', background: active ? 'rgba(255,255,255,0.2)' : 'transparent', color: 'white' }}>
                <Icon size={18} />{label}
              </Link>
            );
          })}
          <Link to="/search" target="_blank" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.9rem', borderRadius: 8, marginBottom: 2, fontWeight: 500, fontSize: '0.9rem', color: '#FFB81C', background: 'rgba(255,184,28,0.1)' }}>
            <MapPin size={18} /> Public Search
          </Link>
        </nav>
        <div style={{ padding: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <Link to="/partner" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.9rem', borderRadius: 8, marginBottom: 4, fontSize: '0.82rem', color: '#FFB81C', fontWeight: 600, background: 'rgba(255,184,28,0.1)' }}>
            <Handshake size={16} /> NLA Partnership
          </Link>
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.9rem', borderRadius: 8, width: '100%', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', fontWeight: 500, fontSize: '0.9rem' }}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>
      <main style={{ marginLeft: 240, flex: 1, padding: '2rem', minHeight: '100vh' }}>{children}</main>
    </div>
  );
}

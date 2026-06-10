import { Link } from 'react-router-dom';
import { Landmark, Search, ArrowLeftRight, AlertCircle, Shield, BarChart3, CheckCircle } from 'lucide-react';

export default function Landing() {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif', color: '#1a202c' }}>
      {/* Nav */}
      <nav style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Landmark size={28} color="#1B3A6B" />
          <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1B3A6B' }}>LandRegistry JM</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/partner" style={{ color: '#1B3A6B', fontWeight: 600 }}>🏛️ NLA Partnership</Link>
          <Link to="/search" style={{ color: '#64748b', fontWeight: 500 }}>Public Search</Link>
          <Link to="/login" style={{ color: '#64748b', fontWeight: 500 }}>Staff Login</Link>
          <Link to="/login" style={{ background: '#1B3A6B', color: 'white', padding: '0.5rem 1.25rem', borderRadius: 8, fontWeight: 600, fontSize: '0.9rem' }}>Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ background: 'linear-gradient(135deg, #1B3A6B 0%, #0f2448 100%)', color: 'white', padding: '5rem 2rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,184,28,0.2)', border: '1px solid rgba(255,184,28,0.4)', borderRadius: 999, padding: '0.4rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#FFB81C', fontWeight: 600 }}>
            🇯🇲 Built for the National Land Agency, Jamaica
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.25rem' }}>
            Jamaica's Digital<br />Land Registry System
          </h1>
          <p style={{ fontSize: '1.15rem', opacity: 0.85, marginBottom: '2rem', lineHeight: 1.7 }}>
            LandRegistry JM digitises land title searches, transfer applications, and encumbrance records for all 14 Jamaican parishes — giving the National Land Agency and solicitors a modern, transparent, and auditable system.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/search" style={{ background: '#FFB81C', color: '#1a202c', padding: '0.85rem 2rem', borderRadius: 10, fontWeight: 700, fontSize: '1rem' }}>Search Land Title</Link>
            <Link to="/login" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', padding: '0.85rem 2rem', borderRadius: 10, fontWeight: 600, fontSize: '1rem', border: '1px solid rgba(255,255,255,0.3)' }}>Book a Demo</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background: '#FFB81C', padding: '1.5rem 2rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
          {[['14', 'Parishes Covered'], ['22+', 'Sample Parcels Loaded'], ['Free', 'Public Title Search'], ['J$50K', 'Per Month / Agency']].map(([val, label]) => (
            <div key={label}><div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1a202c' }}>{val}</div><div style={{ fontSize: '0.85rem', color: '#4a3200', fontWeight: 500 }}>{label}</div></div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '5rem 2rem', background: '#f8fafc' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, textAlign: 'center', marginBottom: '0.75rem' }}>Everything the NLA needs</h2>
          <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '3rem', fontSize: '1.05rem' }}>One platform for NLA officers, parish offices, solicitors, and the public</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
            {[
              { icon: <Search size={28} color="#1B3A6B" />, title: 'Public Title Search', desc: 'Anyone can search land titles by parcel number, owner name, TRN, or address — no login required.' },
              { icon: <ArrowLeftRight size={28} color="#1B3A6B" />, title: 'Transfer Applications', desc: 'Solicitors submit title transfer applications online. NLA officers approve or reject with full audit trail.' },
              { icon: <AlertCircle size={28} color="#1B3A6B" />, title: 'Encumbrance Registry', desc: 'Register and discharge mortgages, caveats, restrictions, and charges against any parcel.' },
              { icon: <BarChart3 size={28} color="#1B3A6B" />, title: 'NLA Dashboard', desc: 'National overview — parcels by parish, land use breakdown, pending transfers, and search volume.' },
              { icon: <Shield size={28} color="#1B3A6B" />, title: 'Secure & Audited', desc: 'JWT authentication, role-based access for NLA admin, parish officers, solicitors. Every action logged.' },
              { icon: <Landmark size={28} color="#1B3A6B" />, title: 'All 14 Parishes', desc: 'Parcels registered across Kingston, St. Andrew, St. James, St. Elizabeth, and all parishes nationwide.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ background: 'white', borderRadius: 12, padding: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div style={{ marginBottom: '0.85rem' }}>{icon}</div>
                <h3 style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '5rem 2rem', background: 'white', textAlign: 'center' }}>
        <div style={{ maxWidth: 500, margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>Simple Pricing</h2>
          <p style={{ color: '#64748b', marginBottom: '2.5rem' }}>Per agency / per month. Free public search always.</p>
          <div style={{ background: '#1B3A6B', color: 'white', borderRadius: 16, padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, right: 0, background: '#FFB81C', color: '#1a202c', padding: '0.4rem 1.25rem', borderBottomLeftRadius: 12, fontWeight: 700, fontSize: '0.85rem' }}>🇯🇲 Jamaica Pricing</div>
            <div style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '0.25rem' }}>J$50,000</div>
            <div style={{ opacity: 0.8, marginBottom: '1.5rem' }}>per agency / per month</div>
            {['Free public title search','Unlimited staff accounts','Transfer application portal','Encumbrance registry','NLA national dashboard','Full audit logging','Free 30-day trial'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.6rem', justifyContent: 'center' }}>
                <CheckCircle size={18} color="#FFB81C" /><span>{f}</span>
              </div>
            ))}
            <Link to="/login" style={{ display: 'inline-block', background: '#FFB81C', color: '#1a202c', padding: '0.85rem 2.5rem', borderRadius: 10, fontWeight: 700, fontSize: '1rem', marginTop: '1.5rem' }}>Start Free Trial</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0f172a', color: '#94a3b8', padding: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: '0.75rem' }}>
          <Landmark size={20} color="#1B3A6B" />
          <span style={{ fontWeight: 700, color: 'white' }}>LandRegistry JM</span>
        </div>
        <p style={{ fontSize: '0.85rem' }}>© 2026 LandRegistry JM — saqlain@schooltrackjm.com — +1 (876) 875-1969</p>
        <p style={{ fontSize: '0.8rem', marginTop: '0.4rem', opacity: 0.6 }}>Proudly built in Jamaica 🇯🇲</p>
      </footer>
    </div>
  );
}

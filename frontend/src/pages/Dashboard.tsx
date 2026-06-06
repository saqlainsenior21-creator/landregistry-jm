import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowLeftRight, Search, BarChart3, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const user = JSON.parse(localStorage.getItem('lr_user') || '{}');

  useEffect(() => { api.get('/api/parcels/stats/overview').then(r => setStats(r.data)).catch(() => {}); }, []);

  const LAND_USE_COLORS: any = { Residential: '#006847', Commercial: '#1B3A6B', Agricultural: '#b45309', Industrial: '#c0392b', Mixed: '#7c3aed' };

  return (
    <div>
      <div className="page-header">
        <div><h1>NLA Dashboard</h1><p style={{ color: '#64748b', marginTop: 4 }}>National Land Agency — Jamaica Land Registry</p></div>
        <Link to="/search" target="_blank" className="btn btn-gold"><Search size={16} /> Public Search</Link>
      </div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">Registered Parcels</div><div className="stat-value">{stats?.totalParcels ?? '—'}</div><div className="stat-sub">All 14 parishes</div></div>
        <div className="stat-card gold"><div className="stat-label">Pending Transfers</div><div className="stat-value">{stats?.pendingTransfers ?? '—'}</div><div className="stat-sub">Awaiting review</div></div>
        <div className="stat-card blue"><div className="stat-label">Total Transfers</div><div className="stat-value">{stats?.totalTransfers ?? '—'}</div><div className="stat-sub">All time</div></div>
        <div className="stat-card"><div className="stat-label">Public Searches</div><div className="stat-value">{stats?.totalSearches ?? '—'}</div><div className="stat-sub">Title searches performed</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
        {/* By Parish */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Parcels by Parish</h2>
          </div>
          {stats?.byParish?.map((p: any) => (
            <div key={p.parish} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '0.88rem' }}>{p.parish}</span>
              <span className="badge badge-green">{p.count}</span>
            </div>
          ))}
        </div>

        {/* By Land Use */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>By Land Use</h2>
          {stats?.byLandUse?.map((l: any) => (
            <div key={l.land_use} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: LAND_USE_COLORS[l.land_use] || '#94a3b8' }} />
                <span style={{ fontSize: '0.88rem' }}>{l.land_use}</span>
              </div>
              <span className="badge badge-blue">{l.count}</span>
            </div>
          ))}
        </div>

        {/* Recent Parcels */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recently Registered</h2>
            <Link to="/parcels" style={{ fontSize: '0.82rem', color: '#1B3A6B', display: 'flex', alignItems: 'center', gap: 4 }}>All <ArrowRight size={14} /></Link>
          </div>
          {stats?.recentParcels?.map((p: any) => (
            <Link to={`/parcels/${p.id}`} key={p.id} style={{ display: 'block', padding: '0.6rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', fontFamily: 'monospace', color: '#1B3A6B' }}>{p.parcel_number}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>{p.registered_owner} — {p.parish}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

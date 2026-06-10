import { useEffect, useState } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import api from '../api';

export default function Reports() {
  const [summary, setSummary] = useState<any>(null);
  useEffect(() => { api.get('/api/reports/summary').then(r => setSummary(r.data)).catch(() => {}); }, []);

  async function downloadCSV(type: string) {
    const res = await api.get(`/api/reports/${type}?format=csv`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url; a.download = `landregistry-${type}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  function jmd(v: number) { return 'J$' + (v || 0).toLocaleString(); }

  return (
    <div>
      <div className="page-header">
        <div><h1>Reports & Export</h1><p style={{ color: '#64748b', marginTop: 4 }}>Analytics, statistics and CSV downloads</p></div>
      </div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">Total Revenue Collected</div><div className="stat-value" style={{ fontSize: '1.4rem' }}>{jmd(summary?.totalRevenue || 0)}</div><div className="stat-sub">From completed transfers</div></div>
        <div className="stat-card gold"><div className="stat-label">Active Encumbrances</div><div className="stat-value">{summary?.encumbranceStats?.reduce((s: number, e: any) => s + e.count, 0) || '—'}</div><div className="stat-sub">Mortgages, caveats, charges</div></div>
        <div className="stat-card blue"><div className="stat-label">Total Transfers</div><div className="stat-value">{summary?.transferStats?.reduce((s: number, t: any) => s + t.count, 0) || '—'}</div><div className="stat-sub">All statuses</div></div>
        <div className="stat-card"><div className="stat-label">Land Use Categories</div><div className="stat-value">{summary?.byLandUse?.length || '—'}</div><div className="stat-sub">Residential, Commercial, Agricultural, etc.</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <BarChart3 size={28} color="#1B3A6B" />
          <h3 style={{ fontWeight: 700 }}>All Parcels</h3>
          <p style={{ color: '#64748b', fontSize: '0.88rem', flex: 1 }}>Export all registered parcels with owner, area, location and status.</p>
          <button className="btn btn-primary btn-sm" style={{ background: '#1B3A6B' }} onClick={() => downloadCSV('parcels')}><Download size={14} /> Export Parcels CSV</button>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <BarChart3 size={28} color="#1B3A6B" />
          <h3 style={{ fontWeight: 700 }}>Transfers History</h3>
          <p style={{ color: '#64748b', fontSize: '0.88rem', flex: 1 }}>Export all transfer applications with consideration, taxes paid, and status.</p>
          <button className="btn btn-primary btn-sm" style={{ background: '#1B3A6B' }} onClick={() => downloadCSV('transfers')}><Download size={14} /> Export Transfers CSV</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Parcels by Parish</h2>
          {summary?.byParish?.map((p: any) => (
            <div key={p.parish} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '0.88rem' }}>{p.parish}</span>
              <span className="badge badge-green">{p.count}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>By Land Use</h2>
          {summary?.byLandUse?.map((l: any) => (
            <div key={l.land_use} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span className="badge badge-blue">{l.land_use}</span>
              <span style={{ fontWeight: 600 }}>{l.count}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Active Encumbrances</h2>
          {summary?.encumbranceStats?.map((e: any) => (
            <div key={e.type} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span className="badge badge-red" style={{ textTransform: 'capitalize' }}>{e.type}</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600 }}>{e.count}</div>
                {e.total > 0 && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{jmd(e.total)}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

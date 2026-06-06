import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import api from '../api';

const PARISHES = ['Kingston','St. Andrew','St. Thomas','Portland','St. Mary','St. Ann','Trelawny','St. James','Hanover','Westmoreland','St. Elizabeth','Manchester','Clarendon','St. Catherine'];
const LAND_USES = ['Residential','Commercial','Agricultural','Industrial','Mixed','Recreational'];

export default function Parcels() {
  const [parcels, setParcels] = useState<any[]>([]);
  const [filter, setFilter] = useState({ parish: '', status: '', land_use: '' });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<any>({ land_use: 'Residential' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function load() {
    const q = new URLSearchParams(filter as any).toString();
    api.get(`/api/parcels?${q}`).then(r => setParcels(r.data));
  }

  useEffect(() => { load(); }, [filter]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    try { await api.post('/api/parcels', form); setShowModal(false); setForm({ land_use: 'Residential' }); load(); }
    catch (err: any) { setError(err.response?.data?.error || 'Failed'); }
  }

  const f = (k: string, v: string) => setForm((p: any) => ({ ...p, [k]: v }));

  function statusBadge(s: string) {
    const map: any = { active: 'badge-green', pending_transfer: 'badge-gold', disputed: 'badge-red', restricted: 'badge-gray' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s.replace('_', ' ')}</span>;
  }

  return (
    <div>
      <div className="page-header">
        <div><h1>Land Parcels</h1><p style={{ color: '#64748b', marginTop: 4 }}>{parcels.length} parcels registered</p></div>
        <button className="btn btn-primary" style={{ background: '#1B3A6B' }} onClick={() => setShowModal(true)}><Plus size={16} /> Register Parcel</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select className="form-group" style={{ margin: 0, padding: '0.5rem 0.9rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem' }} value={filter.parish} onChange={e => setFilter(p => ({ ...p, parish: e.target.value }))}>
          <option value="">All Parishes</option>{PARISHES.map(p => <option key={p}>{p}</option>)}
        </select>
        <select style={{ padding: '0.5rem 0.9rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem' }} value={filter.land_use} onChange={e => setFilter(p => ({ ...p, land_use: e.target.value }))}>
          <option value="">All Land Uses</option>{LAND_USES.map(l => <option key={l}>{l}</option>)}
        </select>
        <select style={{ padding: '0.5rem 0.9rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem' }} value={filter.status} onChange={e => setFilter(p => ({ ...p, status: e.target.value }))}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending_transfer">Pending Transfer</option>
          <option value="disputed">Disputed</option>
          <option value="restricted">Restricted</option>
        </select>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Parcel #</th><th>Registered Owner</th><th>Parish</th><th>Address</th><th>Land Use</th><th>Area</th><th>Status</th><th>Registered</th></tr></thead>
          <tbody>
            {parcels.map(p => (
              <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/parcels/${p.id}`)}>
                <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1B3A6B', fontSize: '0.85rem' }}>{p.parcel_number}</span></td>
                <td style={{ fontWeight: 600 }}>{p.registered_owner}</td>
                <td>{p.parish}</td>
                <td style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.address || '—'}</td>
                <td><span className="badge badge-blue">{p.land_use}</span></td>
                <td style={{ fontSize: '0.85rem' }}>{p.area_acres ? `${p.area_acres} ac` : '—'}</td>
                <td>{statusBadge(p.status)}</td>
                <td style={{ fontSize: '0.82rem', color: '#64748b' }}>{p.registered_date || '—'}</td>
              </tr>
            ))}
            {parcels.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No parcels found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Register New Land Parcel</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group"><label>Parcel Number *</label><input required value={form.parcel_number || ''} onChange={e => f('parcel_number', e.target.value)} placeholder="KGN-001-2026" /></div>
                <div className="form-group"><label>Parish *</label>
                  <select required value={form.parish || ''} onChange={e => f('parish', e.target.value)}>
                    <option value="">Select...</option>{PARISHES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Volume</label><input value={form.volume || ''} onChange={e => f('volume', e.target.value)} /></div>
                <div className="form-group"><label>Folio</label><input value={form.folio || ''} onChange={e => f('folio', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Address</label><input value={form.address || ''} onChange={e => f('address', e.target.value)} /></div>
              <div className="form-row">
                <div className="form-group"><label>District</label><input value={form.district || ''} onChange={e => f('district', e.target.value)} /></div>
                <div className="form-group"><label>Land Use</label>
                  <select value={form.land_use} onChange={e => f('land_use', e.target.value)}>
                    {LAND_USES.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Area (sqm)</label><input type="number" value={form.area_sqm || ''} onChange={e => f('area_sqm', e.target.value)} /></div>
                <div className="form-group"><label>Area (acres)</label><input type="number" step="0.01" value={form.area_acres || ''} onChange={e => f('area_acres', e.target.value)} /></div>
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0.5rem 0 0.75rem', color: '#334155' }}>Owner Information</h3>
              <div className="form-row">
                <div className="form-group"><label>Registered Owner *</label><input required value={form.registered_owner || ''} onChange={e => f('registered_owner', e.target.value)} /></div>
                <div className="form-group"><label>Owner TRN</label><input value={form.owner_trn || ''} onChange={e => f('owner_trn', e.target.value)} placeholder="123-456-789" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Owner Phone</label><input value={form.owner_phone || ''} onChange={e => f('owner_phone', e.target.value)} /></div>
                <div className="form-group"><label>Registered Date</label><input type="date" value={form.registered_date || ''} onChange={e => f('registered_date', e.target.value)} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: '#1B3A6B' }}>Register Parcel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

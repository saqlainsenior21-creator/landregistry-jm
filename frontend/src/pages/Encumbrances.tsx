import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api';

const TYPES = ['mortgage','caveat','restriction','charge','lien','other'];

export default function Encumbrances() {
  const [enc, setEnc] = useState<any[]>([]);
  const [parcels, setParcels] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<any>({ type: 'mortgage' });
  const [error, setError] = useState('');

  function load() { api.get('/api/encumbrances').then(r => setEnc(r.data)); }
  useEffect(() => { load(); api.get('/api/parcels').then(r => setParcels(r.data)); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    const parcel = parcels.find(p => p.id === parseInt(form.parcel_id));
    try {
      await api.post('/api/encumbrances', { ...form, parcel_number: parcel?.parcel_number });
      setShowModal(false); setForm({ type: 'mortgage' }); load();
    } catch (err: any) { setError(err.response?.data?.error || 'Failed'); }
  }

  const f = (k: string, v: string) => setForm((p: any) => ({ ...p, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <div><h1>Encumbrances</h1><p style={{ color: '#64748b', marginTop: 4 }}>Mortgages, caveats, restrictions & charges</p></div>
        <button className="btn btn-primary" style={{ background: '#1B3A6B' }} onClick={() => setShowModal(true)}><Plus size={16} /> Register Encumbrance</button>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Parcel</th><th>Parish</th><th>Type</th><th>Holder</th><th>Amount</th><th>Registered</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {enc.map(e => (
              <tr key={e.id}>
                <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1B3A6B', fontSize: '0.82rem' }}>{e.parcel_number}</span></td>
                <td style={{ fontSize: '0.85rem' }}>{e.parish}</td>
                <td><span className="badge badge-red" style={{ textTransform: 'capitalize' }}>{e.type}</span></td>
                <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{e.holder}</td>
                <td style={{ fontSize: '0.85rem' }}>{e.amount ? `J$${e.amount.toLocaleString()}` : '—'}</td>
                <td style={{ fontSize: '0.82rem', color: '#64748b' }}>{e.registered_date || '—'}</td>
                <td style={{ fontSize: '0.82rem', color: '#64748b' }}>{e.expiry_date || '—'}</td>
                <td><span className={`badge ${e.status === 'active' ? 'badge-red' : 'badge-gray'}`}>{e.status}</span></td>
                <td>{e.status === 'active' && <button className="btn btn-sm btn-secondary" onClick={async () => { await api.put(`/api/encumbrances/${e.id}/discharge`); load(); }}>Discharge</button>}</td>
              </tr>
            ))}
            {enc.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No encumbrances registered</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Register Encumbrance</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Land Parcel *</label>
                <select required value={form.parcel_id || ''} onChange={e => f('parcel_id', e.target.value)}>
                  <option value="">Select parcel...</option>
                  {parcels.map(p => <option key={p.id} value={p.id}>{p.parcel_number} — {p.registered_owner} ({p.parish})</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Type *</label>
                  <select required value={form.type} onChange={e => f('type', e.target.value)}>
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Holder / Institution *</label><input required value={form.holder || ''} onChange={e => f('holder', e.target.value)} placeholder="NCB Jamaica Ltd" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Amount (J$)</label><input type="number" value={form.amount || ''} onChange={e => f('amount', e.target.value)} /></div>
                <div className="form-group"><label>Registered Date</label><input type="date" value={form.registered_date || ''} onChange={e => f('registered_date', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Expiry Date (if applicable)</label><input type="date" value={form.expiry_date || ''} onChange={e => f('expiry_date', e.target.value)} /></div>
              <div className="form-group"><label>Notes</label><textarea rows={2} value={form.notes || ''} onChange={e => f('notes', e.target.value)} /></div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: '#1B3A6B' }}>Register</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

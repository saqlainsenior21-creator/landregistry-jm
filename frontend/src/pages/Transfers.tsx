import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api';

export default function Transfers() {
  const [transfers, setTransfers] = useState<any[]>([]);
  const [parcels, setParcels] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<any>({});
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const user = JSON.parse(localStorage.getItem('lr_user') || '{}');

  function load() {
    const q = filter !== 'all' ? `?status=${filter}` : '';
    api.get(`/api/transfers${q}`).then(r => setTransfers(r.data));
  }
  useEffect(() => { load(); api.get('/api/parcels').then(r => setParcels(r.data)); }, [filter]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    const parcel = parcels.find(p => p.id === parseInt(form.parcel_id));
    try {
      await api.post('/api/transfers', { ...form, parcel_number: parcel?.parcel_number });
      setShowModal(false); setForm({}); load();
    } catch (err: any) { setError(err.response?.data?.error || 'Failed'); }
  }

  async function reviewTransfer(id: number, status: string) {
    await api.put(`/api/transfers/${id}/review`, { status }); load();
  }

  const f = (k: string, v: string) => setForm((p: any) => ({ ...p, [k]: v }));

  function statusBadge(s: string) {
    const map: any = { pending: 'badge-gold', approved: 'badge-blue', completed: 'badge-green', rejected: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
  }

  return (
    <div>
      <div className="page-header">
        <div><h1>Land Transfers</h1><p style={{ color: '#64748b', marginTop: 4 }}>Title transfer applications</p></div>
        <button className="btn btn-primary" style={{ background: '#1B3A6B' }} onClick={() => setShowModal(true)}><Plus size={16} /> New Transfer</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        {['all','pending','approved','completed','rejected'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`} style={filter === s ? { background: '#1B3A6B' } : {}} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Parcel</th><th>Parish</th><th>From Owner</th><th>To Owner</th><th>Consideration</th><th>Solicitor</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {transfers.map(t => (
              <tr key={t.id}>
                <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1B3A6B', fontSize: '0.82rem' }}>{t.parcel_number}</span></td>
                <td style={{ fontSize: '0.85rem' }}>{t.parish}</td>
                <td style={{ fontSize: '0.85rem' }}>{t.from_owner}</td>
                <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{t.to_owner}</td>
                <td style={{ fontSize: '0.85rem' }}>{t.consideration_amount ? `J$${t.consideration_amount.toLocaleString()}` : '—'}</td>
                <td style={{ fontSize: '0.85rem', color: '#64748b' }}>{t.solicitor_name || '—'}</td>
                <td style={{ fontSize: '0.82rem', color: '#64748b' }}>{t.transfer_date}</td>
                <td>{statusBadge(t.status)}</td>
                <td>
                  {t.status === 'pending' && (user.role === 'nla_admin' || user.role === 'parish_officer') && (
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-primary" style={{ background: '#006847' }} onClick={() => reviewTransfer(t.id, 'completed')}>Approve</button>
                      <button className="btn btn-sm btn-danger" onClick={() => reviewTransfer(t.id, 'rejected')}>Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {transfers.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No transfers found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Submit Transfer Application</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Land Parcel *</label>
                <select required value={form.parcel_id || ''} onChange={e => f('parcel_id', e.target.value)}>
                  <option value="">Select parcel...</option>
                  {parcels.filter(p => p.status === 'active').map(p => <option key={p.id} value={p.id}>{p.parcel_number} — {p.registered_owner} ({p.parish})</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group"><label>New Owner Name *</label><input required value={form.to_owner || ''} onChange={e => f('to_owner', e.target.value)} /></div>
                <div className="form-group"><label>New Owner TRN</label><input value={form.to_owner_trn || ''} onChange={e => f('to_owner_trn', e.target.value)} placeholder="123-456-789" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>New Owner Phone</label><input value={form.to_owner_phone || ''} onChange={e => f('to_owner_phone', e.target.value)} /></div>
                <div className="form-group"><label>Consideration (J$)</label><input type="number" value={form.consideration_amount || ''} onChange={e => f('consideration_amount', e.target.value)} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Stamp Duty Paid (J$)</label><input type="number" value={form.stamp_duty_paid || ''} onChange={e => f('stamp_duty_paid', e.target.value)} /></div>
                <div className="form-group"><label>Transfer Tax Paid (J$)</label><input type="number" value={form.transfer_tax_paid || ''} onChange={e => f('transfer_tax_paid', e.target.value)} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Registration Fee (J$)</label><input type="number" value={form.registration_fee || ''} onChange={e => f('registration_fee', e.target.value)} /></div>
                <div className="form-group"><label>Solicitor Name</label><input value={form.solicitor_name || ''} onChange={e => f('solicitor_name', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Notes</label><textarea rows={2} value={form.notes || ''} onChange={e => f('notes', e.target.value)} /></div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: '#1B3A6B' }}>Submit Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
